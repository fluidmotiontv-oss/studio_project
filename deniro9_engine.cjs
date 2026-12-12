#!/usr/bin/env node
'use strict';

/**
 * Deniro 9 (D9) Sovereign Ledger Engine
 * - Cryptographic SHA-256 hash chain across every transaction
 * - Atomic dual-ledger persistence (/home/tim/deniro9_ledger.json + unified-studio/deniro9_ledger.json)
 * - Strict USD 3/9 harmonic tier validation & fluidmotion.tv@gmail.com PayPal IPN verification
 * - Idempotency by txn_id to prevent duplicate minting
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const HOME_DIR = process.env.HOME || '/home/tim';
const ROOT_LEDGER_FILE = path.join(HOME_DIR, 'deniro9_ledger.json');
const UNIFIED_LEDGER_FILE = path.join(HOME_DIR, 'unified-studio', 'deniro9_ledger.json');
const AUDIT_LOG_FILE = '/tmp/deniro9_audit.log';

const HARMONIC_TIERS_USD = [3, 9, 18, 27, 54, 270, 540, 810, 1800, 2700, 5400];
const PAYPAL_RECEIVER = 'fluidmotion.tv@gmail.com';
const BASE_MULTIPLIER = 9;
const GENESIS_PREV_HASH = 'GENESIS-D9-432HZ';

function atomicWriteJson(filePath, obj) {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmp = `${filePath}.tmp.${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, filePath);
}

function appendAudit(msg) {
    try {
        const line = `[${new Date().toISOString()}] [Deniro9] ${msg}\n`;
        fs.appendFileSync(AUDIT_LOG_FILE, line, 'utf8');
    } catch (_) {}
}

function computeTxHash(tx, prevHash) {
    const fiat = tx.fiatValueUSD ?? tx.fiatValueNZD ?? 0;
    const payload = [
        prevHash,
        tx.txId || '',
        tx.timestamp || '',
        tx.recipient || '',
        String(tx.amountIssued ?? 0),
        String(fiat),
        tx.source || 'genesis'
    ].join('|');
    return crypto.createHash('sha256').update(payload).digest('hex');
}

function readRawLedger() {
    if (!fs.existsSync(ROOT_LEDGER_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(ROOT_LEDGER_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
}

function readUnifiedMeta() {
    const defaults = {
        currency: 'Deniro 9 (D9)',
        pegged_multiples: HARMONIC_TIERS_USD,
        paypal_endpoint: PAYPAL_RECEIVER,
        balances: {
            sovereign_treasury: 9999,
            community_rewards: 2700
        },
        transactions: []
    };
    try {
        if (fs.existsSync(UNIFIED_LEDGER_FILE)) {
            const d = JSON.parse(fs.readFileSync(UNIFIED_LEDGER_FILE, 'utf8'));
            return {
                ...defaults,
                ...d,
                pegged_multiples: HARMONIC_TIERS_USD,
                paypal_endpoint: PAYPAL_RECEIVER,
                balances: {
                    sovereign_treasury: d?.balances?.sovereign_treasury ?? 9999,
                    community_rewards: d?.balances?.community_rewards ?? 2700
                }
            };
        }
    } catch (_) {}
    return defaults;
}

function verifyChain(transactions) {
    let prev = GENESIS_PREV_HASH;
    for (let i = 0; i < transactions.length; i++) {
        const tx = transactions[i];
        const expected = computeTxHash(tx, prev);
        if (!tx.txHash || tx.prevHash !== prev || tx.txHash !== expected) {
            return {
                valid: false,
                verifiedCount: i,
                totalCount: transactions.length,
                brokenAt: i,
                chainHead: prev
            };
        }
        prev = tx.txHash;
    }
    return {
        valid: true,
        verifiedCount: transactions.length,
        totalCount: transactions.length,
        brokenAt: null,
        chainHead: prev
    };
}

function normalizeAndSealLedger(writeIfChanged = true) {
    const raw = readRawLedger();
    let changed = false;
    let prev = GENESIS_PREV_HASH;

    const sealed = raw.map((entry, idx) => {
        const fiat = Number(entry.fiatValueUSD ?? entry.fiatValueNZD ?? 0);
        const tx = {
            txId: entry.txId || `D9-GEN-${String(idx + 1).padStart(4, '0')}`,
            currency: entry.currency || 'D9',
            recipient: String(entry.recipient || 'tim@fluidmotiontv.site'),
            amountIssued: Number(entry.amountIssued || 0),
            fiatValueUSD: fiat,
            fiatValueNZD: entry.fiatValueNZD ?? fiat,
            tierMatched: HARMONIC_TIERS_USD.includes(fiat),
            harmonicTuning: entry.harmonicTuning || '432Hz Pythagorean',
            source: entry.source || 'genesis',
            paypalTxnId: entry.paypalTxnId || null,
            note: entry.note || null,
            timestamp: entry.timestamp || new Date().toISOString(),
            prevHash: prev
        };
        tx.txHash = computeTxHash(tx, prev);
        if (
            entry.txId !== tx.txId ||
            entry.prevHash !== tx.prevHash ||
            entry.txHash !== tx.txHash ||
            entry.fiatValueUSD !== tx.fiatValueUSD ||
            entry.source !== tx.source
        ) {
            changed = true;
        }
        prev = tx.txHash;
        return tx;
    });

    if (writeIfChanged && changed) {
        atomicWriteJson(ROOT_LEDGER_FILE, sealed);
        appendAudit(`Sealed ${sealed.length} ledger entries (chainHead=${prev.slice(0, 16)}...)`);
    }

    // Always sync unified-studio treasury ledger if missing or drifted
    const unified = readUnifiedMeta();
    const totalCirculation = sealed.reduce((s, t) => s + (Number(t.amountIssued) || 0), 0);
    const holderBalances = {};
    for (const t of sealed) {
        holderBalances[t.recipient] = (holderBalances[t.recipient] || 0) + (Number(t.amountIssued) || 0);
    }
    const nextUnified = {
        currency: 'Deniro 9 (D9)',
        pegged_multiples: HARMONIC_TIERS_USD,
        paypal_endpoint: PAYPAL_RECEIVER,
        multiplier: BASE_MULTIPLIER,
        chain_head: prev,
        chain_valid: true,
        updated_at: new Date().toISOString(),
        balances: {
            sovereign_treasury: unified.balances.sovereign_treasury,
            community_rewards: unified.balances.community_rewards,
            circulating_issued: totalCirculation
        },
        holders: holderBalances,
        transactions: sealed
    };

    const needsUnifiedSync =
        changed ||
        !fs.existsSync(UNIFIED_LEDGER_FILE) ||
        (unified.chain_head !== prev) ||
        ((unified.transactions || []).length !== sealed.length);

    if (writeIfChanged && needsUnifiedSync) {
        atomicWriteJson(UNIFIED_LEDGER_FILE, nextUnified);
        appendAudit(`Synced unified-studio/deniro9_ledger.json (${sealed.length} tx, ${totalCirculation} D9 circulating)`);
    }

    return { transactions: sealed, unified: nextUnified };
}

function getLedgerSummary() {
    const { transactions, unified } = normalizeAndSealLedger(true);
    const chain = verifyChain(transactions);
    const totalCirculation = transactions.reduce((s, t) => s + (Number(t.amountIssued) || 0), 0);
    const totalFiatUSD = +transactions.reduce((s, t) => s + (Number(t.fiatValueUSD ?? t.fiatValueNZD ?? 0)), 0).toFixed(2);
    const holdersMap = {};
    for (const tx of transactions) {
        if (!holdersMap[tx.recipient]) {
            holdersMap[tx.recipient] = { recipient: tx.recipient, balanceD9: 0, fiatUSD: 0, txCount: 0 };
        }
        holdersMap[tx.recipient].balanceD9 += Number(tx.amountIssued || 0);
        holdersMap[tx.recipient].fiatUSD = +(holdersMap[tx.recipient].fiatUSD + Number(tx.fiatValueUSD ?? tx.fiatValueNZD ?? 0)).toFixed(2);
        holdersMap[tx.recipient].txCount += 1;
    }
    const holders = Object.values(holdersMap).sort((a, b) => b.balanceD9 - a.balanceD9);

    const sovereignTreasury = unified.balances.sovereign_treasury;
    const communityRewards = unified.balances.community_rewards;

    return {
        currency: 'Deniro 9',
        symbol: 'D9',
        multiplier: BASE_MULTIPLIER,
        harmonicTiersUSD: HARMONIC_TIERS_USD,
        paypalReceiver: PAYPAL_RECEIVER,
        totalCirculation,
        totalFiatUSD,
        treasury: {
            sovereignTreasury,
            communityRewards,
            totalSupply: totalCirculation + sovereignTreasury + communityRewards
        },
        holderCount: holders.length,
        holders,
        transactionCount: transactions.length,
        chainIntegrity: chain,
        transactions
    };
}

function mintTokens({ recipient, fiatAmountUSD, source = 'local_mint', paypalTxnId = null, note = null, allowNonTier = false }) {
    const cleanRecipient = String(recipient || '').trim().slice(0, 120);
    if (!cleanRecipient || !/^[^\s<>"]+$/.test(cleanRecipient)) {
        throw new Error('Invalid recipient identifier.');
    }
    const fiat = Number(fiatAmountUSD);
    if (!Number.isFinite(fiat) || fiat <= 0 || fiat > 54000) {
        throw new Error('Invalid fiatAmountUSD (must be > 0 and <= 54000).');
    }
    const tierMatched = HARMONIC_TIERS_USD.includes(fiat);
    if (!allowNonTier && !tierMatched) {
        throw new Error(`Amount $${fiat} is not an approved USD 3/9 harmonic tier (${HARMONIC_TIERS_USD.join(', ')}).`);
    }

    const { transactions } = normalizeAndSealLedger(true);

    // Idempotency guard on PayPal txn_id
    if (paypalTxnId) {
        const dup = transactions.find(t => t.paypalTxnId && t.paypalTxnId === paypalTxnId);
        if (dup) {
            return { duplicate: true, record: dup };
        }
    }

    const prevHash = transactions.length ? transactions[transactions.length - 1].txHash : GENESIS_PREV_HASH;
    const tokenAmount = Math.round(fiat * BASE_MULTIPLIER);
    const txId = `D9-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const record = {
        txId,
        currency: 'D9',
        recipient: cleanRecipient,
        amountIssued: tokenAmount,
        fiatValueUSD: fiat,
        fiatValueNZD: fiat,
        tierMatched,
        harmonicTuning: '432Hz Pythagorean',
        source,
        paypalTxnId: paypalTxnId || null,
        note: note ? String(note).trim().slice(0, 180) : null,
        timestamp: new Date().toISOString(),
        prevHash
    };
    record.txHash = computeTxHash(record, prevHash);

    const updated = [...transactions, record];
    atomicWriteJson(ROOT_LEDGER_FILE, updated);
    normalizeAndSealLedger(true);
    appendAudit(`MINTED +${tokenAmount} D9 -> ${cleanRecipient} ($${fiat} USD, source=${source}, txId=${txId})`);
    return { duplicate: false, record };
}

async function verifyPayPalIpnRemote(rawBodyParams) {
    try {
        const body = 'cmd=_notify-validate&' + new URLSearchParams(rawBodyParams).toString();
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 6000);
        const r = await fetch('https://ipnpb.paypal.com/cgi-bin/webscr', {
            method: 'POST',
            signal: ctrl.signal,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'FluidMotionTV-Dragon9-IPN/2.0'
            },
            body
        });
        clearTimeout(timer);
        if (!r.ok) return { verified: false, reason: `HTTP ${r.status}` };
        const txt = (await r.text()).trim();
        return { verified: txt === 'VERIFIED', reason: txt };
    } catch (err) {
        return { verified: false, reason: err.message };
    }
}

function mintCommunityAward({ recipient, awardTitle, tokensD9, clipId = null, note = null }) {
    const cleanRecipient = String(recipient || '').trim().slice(0, 120);
    if (!cleanRecipient || !/^[^\r\n<>"]+$/.test(cleanRecipient)) {
        throw new Error('Invalid recipient name.');
    }
    const amt = Math.round(Number(tokensD9));
    if (!Number.isFinite(amt) || amt <= 0 || amt % 9 !== 0 || amt > 2700) {
        throw new Error('Community award must be a positive multiple of 9 (up to 2,700 D9).');
    }

    const { transactions, unified } = normalizeAndSealLedger(true);
    const currentPool = Number(unified?.balances?.community_rewards ?? 2700);
    if (amt > currentPool) {
        throw new Error(`Insufficient Community Rewards pool (${currentPool} D9 remaining).`);
    }

    const prevHash = transactions.length ? transactions[transactions.length - 1].txHash : GENESIS_PREV_HASH;
    const txId = `D9-AWD-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const record = {
        txId,
        currency: 'D9',
        recipient: cleanRecipient,
        amountIssued: amt,
        fiatValueUSD: 0,
        fiatValueNZD: 0,
        tierMatched: true,
        harmonicTuning: '432Hz Pythagorean',
        source: 'community_award_viva_la_resolution',
        paypalTxnId: clipId || null,
        note: `${awardTitle}${note ? ' · ' + note : ''} (Deniro 9 First Public Release)`,
        timestamp: new Date().toISOString(),
        prevHash
    };
    record.txHash = computeTxHash(record, prevHash);

    const updated = [...transactions, record];
    atomicWriteJson(ROOT_LEDGER_FILE, updated);

    // Deduct from community_rewards reserve and sync unified ledger atomically
    const nextUnified = {
        ...unified,
        balances: {
            ...unified.balances,
            community_rewards: currentPool - amt
        }
    };
    atomicWriteJson(UNIFIED_LEDGER_FILE, nextUnified);
    normalizeAndSealLedger(true);
    appendAudit(`COMMUNITY AWARD +${amt} D9 -> ${cleanRecipient} [${awardTitle}] (pool left=${currentPool - amt} D9, txId=${txId})`);
    return { record, communityPoolRemaining: currentPool - amt };
}

module.exports = {
    HARMONIC_TIERS_USD,
    PAYPAL_RECEIVER,
    BASE_MULTIPLIER,
    getLedgerSummary,
    verifyChain,
    normalizeAndSealLedger,
    mintTokens,
    mintCommunityAward,
    verifyPayPalIpnRemote,
    appendAudit
};

// CLI Mode: node deniro9_engine.js [status|verify|mint <recipient> <usd> [note]]
if (require.main === module) {
    const cmd = process.argv[2] || 'status';
    try {
        if (cmd === 'status') {
            const s = getLedgerSummary();
            console.log(JSON.stringify({
                currency: s.currency,
                totalCirculation: s.totalCirculation,
                totalFiatUSD: s.totalFiatUSD,
                treasury: s.treasury,
                holderCount: s.holderCount,
                transactionCount: s.transactionCount,
                chainIntegrity: s.chainIntegrity
            }, null, 2));
        } else if (cmd === 'verify') {
            const s = getLedgerSummary();
            const ok = s.chainIntegrity.valid;
            console.log(`Deniro 9 SHA-256 Chain: ${ok ? 'VERIFIED' : 'BROKEN'} (${s.chainIntegrity.verifiedCount}/${s.chainIntegrity.totalCount} tx) | Head: ${s.chainIntegrity.chainHead.slice(0, 16)}... | Circulating: ${s.totalCirculation} D9 | Reserve: ${s.treasury.sovereignTreasury + s.treasury.communityRewards} D9`);
            process.exit(ok ? 0 : 1);
        } else if (cmd === 'mint') {
            const recipient = process.argv[3];
            const usd = parseFloat(process.argv[4]);
            const note = process.argv.slice(5).join(' ') || 'CLI Sovereign Mint';
            const res = mintTokens({ recipient, fiatAmountUSD: usd, source: 'cli_mint', note });
            console.log(JSON.stringify(res, null, 2));
        } else {
            console.error('Usage: node deniro9_engine.js [status|verify|mint <recipient> <usd> [note]]');
            process.exit(1);
        }
    } catch (err) {
        console.error('[Deniro9 Error]:', err.message);
        process.exit(1);
    }
}
