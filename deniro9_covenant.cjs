#!/usr/bin/env node
'use strict';

/**
 * Deniro 9 (D9) Official 9,054 D9 Attendee Covenant, Signature & Mud-Hand Verification Engine
 * Tranches:
 *   - 3,018 D9 Active Trade (must be used within 3 months)
 *   - 3,018 D9 Vaulted Savings
 *   - 3,018 D9 Next Manu at the Wharf (must be used by or at next Manu)
 * Total: 9,054 D9 per verified signatory
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const HOME_DIR = process.env.HOME || '/home/tim';
const CORE_DIR = path.join(HOME_DIR, 'FluidMotion_Sovereign_Node', 'sovereign_core');
const COV_DIR = path.join(CORE_DIR, 'covenants');
const REGISTRY_FILE = path.join(CORE_DIR, 'covenants_registry.json');
const OUTBOX_FILE = path.join(CORE_DIR, 'covenant_email_outbox.json');
const MAILER_BIN = path.join(HOME_DIR, 'studio_project', 'd9_covenant_mailer.py');

const TRANCHE_D9 = 3018;
const TOTAL_D9 = 9054; // 3018 * 3

fs.mkdirSync(COV_DIR, { recursive: true });

function atomicWriteJson(filePath, data) {
    const tmp = `${filePath}.tmp.${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, filePath);
}

function readJsonArray(filePath) {
    if (!fs.existsSync(filePath)) return [];
    try {
        const d = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        return Array.isArray(d) ? d : [];
    } catch (_) {
        return [];
    }
}

function sanitizeText(val, maxLen) {
    return String(val ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function saveDataUrl(dataUrl, destPath, maxBytes) {
    const m = String(dataUrl || '').match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/);
    if (!m) return null;
    const buf = Buffer.from(m[2].replace(/\s+/g, ''), 'base64');
    if (buf.length < 100 || buf.length > maxBytes) return null;
    fs.writeFileSync(destPath, buf);
    return {
        bytes: buf.length,
        mime: m[1],
        sha256: crypto.createHash('sha256').update(buf).digest('hex')
    };
}

function addThreeMonthsIso(dateObj) {
    const d = new Date(dateObj.getTime());
    d.setMonth(d.getMonth() + 3);
    return d.toISOString().slice(0, 10);
}

function signCovenant(body = {}, deniro9Engine = null) {
    const fullName = sanitizeText(body.fullName, 80);
    const email = sanitizeText(body.email, 120).toLowerCase();
    const crewHandle = sanitizeText(body.crewHandle, 48) || fullName;
    const agreedAcceptance = Boolean(body.agreedAcceptance);
    const agreedTranches = Boolean(body.agreedTranches);
    const agreedTradeHustle = Boolean(body.agreedTradeHustle);

    if (fullName.length < 2) throw new Error('Please enter your full name to officially sign.');
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) throw new Error('Please enter a valid email address so we can send your signed certificate.');
    if (!agreedAcceptance || !agreedTranches || !agreedTradeHustle) {
        throw new Error('You must confirm all 3 Covenant acceptance checkboxes before signing.');
    }

    const registry = readJsonArray(REGISTRY_FILE);
    const existing = registry.find(r => r.email === email);
    if (existing) {
        return {
            duplicate: true,
            certificate: existing,
            message: `Already signed! Here is your existing official certificate (${existing.certId}).`
        };
    }

    const now = new Date();
    const signedAt = now.toISOString();
    const threeMonthDeadline = addThreeMonthsIso(now);
    const certId = `D9-COV-${now.getTime().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const entryDir = path.join(COV_DIR, certId);
    fs.mkdirSync(entryDir, { recursive: true });

    const sigInfo = saveDataUrl(body.signatureDataUrl, path.join(entryDir, 'signature.png'), 350 * 1024);
    if (!sigInfo) {
        try { fs.rmSync(entryDir, { recursive: true, force: true }); } catch (_) {}
        throw new Error('Please draw your signature in the signature box before submitting.');
    }

    const mudInfo = body.mudPhotoDataUrl
        ? saveDataUrl(body.mudPhotoDataUrl, path.join(entryDir, 'mud_hand_wharf.jpg'), 2.5 * 1024 * 1024)
        : null;

    const certHash = crypto.createHash('sha256').update([
        certId,
        fullName,
        email,
        signedAt,
        String(TOTAL_D9),
        `3018:3m:${threeMonthDeadline}`,
        '3018:vault',
        '3018:next-manu',
        sigInfo.sha256,
        mudInfo ? mudInfo.sha256 : 'no-mud-photo'
    ].join('|')).digest('hex');

    const record = {
        certId,
        fullName,
        crewHandle,
        email,
        signedAt,
        totalD9: TOTAL_D9,
        tranches: {
            activeTrade3Months: { amountD9: TRANCHE_D9, deadline: threeMonthDeadline, rule: 'Must be used within 3 months (negotiate 50/50 with local shops & trade locally)' },
            vaultedSavings: { amountD9: TRANCHE_D9, rule: 'Vaulted for long-term community savings' },
            nextManuAtWharf: { amountD9: TRANCHE_D9, rule: 'Must be used by or at the next Manu Bomb Day at Port Waikato Wharf' }
        },
        agreedAcceptance: true,
        agreedTranches: true,
        agreedTradeHustle: true,
        signatureSha256: sigInfo.sha256,
        mudHandVerified: Boolean(mudInfo),
        mudPhotoSha256: mudInfo ? mudInfo.sha256 : null,
        certHash,
        emailStatus: 'queued'
    };

    registry.push(record);
    atomicWriteJson(REGISTRY_FILE, registry);

    // Queue official email certificate & attempt immediate SMTP dispatch
    const outbox = readJsonArray(OUTBOX_FILE);
    outbox.push({
        certId,
        fullName,
        email,
        signedAt,
        threeMonthDeadline,
        mudHandVerified: record.mudHandVerified,
        certHash,
        status: 'queued',
        createdAt: signedAt
    });
    atomicWriteJson(OUTBOX_FILE, outbox);

    // Fire-and-forget mailer (sends immediately if SMTP_PASS is set in .env; stays safely queued otherwise)
    if (fs.existsSync(MAILER_BIN)) {
        execFile('/usr/bin/python3', [MAILER_BIN, '--cert-id', certId], { timeout: 20000 }, (err, stdout) => {
            if (!err && stdout) {
                try {
                    const mres = JSON.parse(stdout.trim());
                    if (mres.sent > 0) {
                        const fresh = readJsonArray(REGISTRY_FILE);
                        const idx = fresh.findIndex(r => r.certId === certId);
                        if (idx >= 0) {
                            fresh[idx].emailStatus = 'sent';
                            atomicWriteJson(REGISTRY_FILE, fresh);
                        }
                    }
                } catch (_) {}
            }
        });
    }

    if (deniro9Engine && typeof deniro9Engine.appendAudit === 'function') {
        deniro9Engine.appendAudit(
            `COVENANT SIGNED ${certId}: ${fullName} <${email}> | 9,054 D9 (3x3,018) | mudHand=${record.mudHandVerified}`
        );
    }

    return {
        duplicate: false,
        certificate: record,
        message: `VIVA LA RESOLUTION! Official 9,054 D9 Certificate (${certId}) sealed & queued for ${email}!`
    };
}

function getPublicCovenantStats() {
    const list = readJsonArray(REGISTRY_FILE);
    const mudCount = list.filter(r => r.mudHandVerified).length;
    return {
        covenant: 'Deniro 9 (D9) First Public Release — 9,054 D9 Attendee Covenant',
        totalSigned: list.length,
        totalD9Committed: list.length * TOTAL_D9,
        mudHandVerifiedCount: mudCount,
        trancheBreakdown: { activeTrade3Months: TRANCHE_D9, vaultedSavings: TRANCHE_D9, nextManuAtWharf: TRANCHE_D9, total: TOTAL_D9 },
        recentSignatories: list.slice(-15).reverse().map(r => ({
            certId: r.certId,
            crewHandle: r.crewHandle,
            mudHandVerified: Boolean(r.mudHandVerified),
            signedAt: r.signedAt,
            certHashShort: (r.certHash || '').slice(0, 12)
        }))
    };
}

function getPrivateCovenantRecords() {
    const list = readJsonArray(REGISTRY_FILE);
    const outbox = readJsonArray(OUTBOX_FILE);
    return {
        count: list.length,
        totalD9Committed: list.length * TOTAL_D9,
        outboxQueued: outbox.filter(o => o.status !== 'sent').length,
        outboxSent: outbox.filter(o => o.status === 'sent').length,
        records: list
    };
}

module.exports = {
    TRANCHE_D9,
    TOTAL_D9,
    signCovenant,
    getPublicCovenantStats,
    getPrivateCovenantRecords
};
