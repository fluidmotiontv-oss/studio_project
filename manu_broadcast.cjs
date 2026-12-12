#!/usr/bin/env node
'use strict';

/**
 * Port Waikato Manu Bomb Wharf Jump — Looping Master Broadcast Engine
 * - Streaming zero-RAM-bloat phone video uploads (up to 95 MB, Cloudflare-safe)
 * - Auto-selects external archive drive if mounted, else ~/studio_project/manu_broadcast
 * - Strict 2 GiB free-space guard to protect dragon9
 * - Background single-worker ffmpeg optimization (720p H.264 +faststart AAC) for universal mobile/TV playback
 * - Synchronized Looping Master Broadcast cursor + Splash Cheer leaderboard + Organiser PIN moderation
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const HOME_DIR = process.env.HOME || '/home/tim';
const EXT_STORE = '/media/single_terror_bite/D9_Archives/manu_broadcast';
const LOCAL_STORE = path.join(HOME_DIR, 'studio_project', 'manu_broadcast');
const MAX_UPLOAD_BYTES = 95 * 1024 * 1024; // 95 MB (safely under Cloudflare's 100 MB body cap)
const MIN_FREE_BYTES = 2 * 1024 * 1024 * 1024; // Keep >= 2 GiB free on disk
const ALLOWED_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v']);
const ALLOWED_STYLES = [
    'Classic Manu',
    'Best Montage',
    'Best Smile & Aroha',
    'Gorilla',
    'Pin / Pencil',
    'Coffin / Staple',
    'Freestyle / Tandem',
    'Tamariki / Youth Splash',
    'Crowd / Wharf Vibe'
];
const DENIRO9_AWARDS = [
    { key: 'best-manu', label: 'Best Manu Bomb', d9: 486, desc: 'Biggest boom & cleanest splash off the wharf' },
    { key: 'best-montage', label: 'Best Wharf Montage', d9: 486, desc: 'Sickest edit & multi-jump highlight reel' },
    { key: 'best-smile', label: 'Best Smile & Wharf Aroha', d9: 243, desc: 'Purest stoke, smile & whanau energy' },
    { key: 'best-freestyle', label: 'Best Freestyle / Gorilla / Coffin', d9: 243, desc: 'Wildest form & creative air' },
    { key: 'best-tamariki', label: 'Best Tamariki / Youth Splash', d9: 162, desc: 'Next-gen Port Waikato bombers' },
    { key: 'mesh-pioneer', label: 'Community Mesh Pioneer', d9: 81, desc: 'Early rooftop relay & mesh ISP supporter' }
];

function resolveStoreDir() {
    try {
        if (fs.existsSync('/media/single_terror_bite/D9_Archives')) {
            fs.mkdirSync(EXT_STORE, { recursive: true });
            fs.accessSync(EXT_STORE, fs.constants.W_OK);
            return EXT_STORE;
        }
    } catch (_) {}
    fs.mkdirSync(LOCAL_STORE, { recursive: true });
    return LOCAL_STORE;
}

const STORE_DIR = resolveStoreDir();
const CLIPS_DIR = path.join(STORE_DIR, 'clips');
const THUMBS_DIR = path.join(STORE_DIR, 'thumbs');
const DB_FILE = path.join(STORE_DIR, 'manu_clips.json');
const STATE_FILE = path.join(STORE_DIR, 'manu_state.json');
const SHOUTOUTS_FILE = path.join(STORE_DIR, 'manu_shoutouts.json');
const SHOPS_FILE = path.join(STORE_DIR, 'manu_d9_shops.json');
const MONTAGE_FILE = path.join(STORE_DIR, 'port-waikato-manu-highlights.mp4');
const MESH_DB_FILE = path.join(HOME_DIR, 'FluidMotion_Sovereign_Node', 'sovereign_core', 'community_mesh_nodes.json');
const MESH_ROLES = ['Phone / Supporter', 'Home Rooftop Relay', 'Wharf / Business Host', 'Solar / Off-Grid Node'];
fs.mkdirSync(CLIPS_DIR, { recursive: true });
fs.mkdirSync(THUMBS_DIR, { recursive: true });
fs.mkdirSync(path.dirname(MESH_DB_FILE), { recursive: true });

function atomicWriteJson(filePath, data) {
    const tmp = `${filePath}.tmp.${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, filePath);
}

function readClips() {
    if (!fs.existsSync(DB_FILE)) return [];
    try {
        const arr = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        return Array.isArray(arr) ? arr : [];
    } catch (_) {
        return [];
    }
}

function saveClips(clips) {
    atomicWriteJson(DB_FILE, clips);
}

function sanitizeText(val, maxLen, fallback = '') {
    const s = String(val ?? '').replace(/[\r\n\t]+/g, ' ').trim();
    return (s || fallback).slice(0, maxLen);
}

function checkFreeSpace() {
    try {
        const st = fs.statfsSync(STORE_DIR);
        const avail = Number(st.bavail) * Number(st.bsize);
        return { ok: avail >= MIN_FREE_BYTES, availGiB: +(avail / (1024 ** 3)).toFixed(2) };
    } catch (_) {
        return { ok: true, availGiB: null };
    }
}

// Single-worker background ffmpeg optimization queue (keeps CPU & disk lean)
const transcodeQueue = [];
let transcodeRunning = false;

function probeDuration(filePath) {
    return new Promise((resolve) => {
        execFile('ffprobe', [
            '-v', 'error',
            '-show_entries', 'format=duration',
            '-of', 'default=noprint_wrappers=1:nokey=1',
            filePath
        ], { timeout: 10000 }, (err, stdout) => {
            if (err) return resolve(null);
            const sec = parseFloat(String(stdout || '').trim());
            resolve(Number.isFinite(sec) && sec > 0 ? Math.round(sec) : null);
        });
    });
}

function hasAudioStream(filePath) {
    return new Promise((resolve) => {
        execFile('ffprobe', [
            '-v', 'error',
            '-select_streams', 'a:0',
            '-show_entries', 'stream=codec_type',
            '-of', 'default=noprint_wrappers=1:nokey=1',
            filePath
        ], { timeout: 8000 }, (err, stdout) => {
            if (err) return resolve(false);
            resolve(String(stdout || '').trim() === 'audio');
        });
    });
}

function generateThumbnail(inputPath, clipId) {
    return new Promise((resolve) => {
        const thumbPath = path.join(THUMBS_DIR, `${clipId}.jpg`);
        const runCapture = (seekSec, fallback) => {
            execFile('ffmpeg', [
                '-y',
                '-ss', seekSec,
                '-i', inputPath,
                '-frames:v', '1',
                '-vf', "scale='min(360,iw)':-2",
                '-q:v', '5',
                thumbPath
            ], { timeout: 20000 }, (err) => {
                if (!err && fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 512) {
                    return resolve(true);
                }
                if (fallback) return runCapture('00:00:00', false);
                resolve(false);
            });
        };
        runCapture('00:00:01', true);
    });
}

function getThumbFile(id) {
    const safeId = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!safeId) return null;
    const thumbPath = path.join(THUMBS_DIR, `${safeId}.jpg`);
    return fs.existsSync(thumbPath) ? thumbPath : null;
}

// === LIVE MC ANNOUNCEMENTS, HEAT LABEL & MONTAGE STATE ===
let montageRunning = false;

function readBroadcastState() {
    const base = {
        announcement: '',
        heatLabel: 'OPEN WHARF WARMUP · DROP YOUR MANU!',
        updatedAt: null,
        montage: { status: 'idle', clipCount: 0, sizeMB: 0, builtAt: null, error: null }
    };
    if (!fs.existsSync(STATE_FILE)) return base;
    try {
        const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
        return { ...base, ...parsed, montage: { ...base.montage, ...(parsed.montage || {}) } };
    } catch (_) {
        return base;
    }
}

function saveBroadcastState(st) {
    atomicWriteJson(STATE_FILE, st);
}

function setAnnouncement({ text, heatLabel } = {}) {
    const st = readBroadcastState();
    if (text !== undefined) st.announcement = sanitizeText(text, 180, '');
    if (heatLabel !== undefined) st.heatLabel = sanitizeText(heatLabel, 64, 'OPEN WHARF SESSION');
    st.updatedAt = new Date().toISOString();
    saveBroadcastState(st);
    return st;
}

// === LIVE WHARF CROWD SHOUTOUTS ===
function readShoutouts() {
    if (!fs.existsSync(SHOUTOUTS_FILE)) return [];
    try {
        const arr = JSON.parse(fs.readFileSync(SHOUTOUTS_FILE, 'utf8'));
        return Array.isArray(arr) ? arr : [];
    } catch (_) {
        return [];
    }
}

function saveShoutouts(list) {
    atomicWriteJson(SHOUTOUTS_FILE, list.slice(-120));
}

function listShoutouts(limit = 30) {
    return readShoutouts().slice(-limit).reverse();
}

function addShoutout({ author, message, tag } = {}) {
    const cleanMsg = sanitizeText(message, 140, '');
    if (cleanMsg.length < 2) throw new Error('Shoutout message is too short!');
    const cleanAuthor = sanitizeText(author, 36, 'Wharf Fan');
    const cleanTag = sanitizeText(tag, 18, '💦');
    const entry = {
        id: `sh-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
        author: cleanAuthor,
        message: cleanMsg,
        tag: cleanTag,
        createdAt: new Date().toISOString()
    };
    const list = readShoutouts();
    // Soft duplicate flood guard (same author + same text within 10s)
    const last = list[list.length - 1];
    if (last && last.author.toLowerCase() === cleanAuthor.toLowerCase() && last.message.toLowerCase() === cleanMsg.toLowerCase()) {
        const ageMs = Date.now() - Date.parse(last.createdAt || 0);
        if (ageMs < 10000) return last;
    }
    list.push(entry);
    saveShoutouts(list);
    return entry;
}

function deleteShoutout(id) {
    const list = readShoutouts();
    const idx = list.findIndex(s => s.id === String(id || ''));
    if (idx < 0) return false;
    list.splice(idx, 1);
    saveShoutouts(list);
    return true;
}

// === MASTER HIGHLIGHT MONTAGE REEL COMPILER (ORGANISER) ===
async function compileMasterMontage({ maxClips = 10, clipDurationSec = 10 } = {}) {
    if (montageRunning) {
        return { status: 'building', message: 'Master Highlight Montage is already compiling on Dragon 9...' };
    }
    const space = checkFreeSpace();
    if (!space.ok) {
        throw new Error(`Storage low (${space.availGiB} GiB free) — need at least 2 GiB free to compile montage.`);
    }
    const allClips = readClips().filter(c => fs.existsSync(path.join(CLIPS_DIR, c.filename)));
    if (!allClips.length) {
        throw new Error('No clips uploaded yet — upload at least 1 Manu Bomb clip first!');
    }

    const ranked = [...allClips]
        .sort((a, b) =>
            ((Array.isArray(b.awards) ? b.awards.length : 0) - (Array.isArray(a.awards) ? a.awards.length : 0)) ||
            ((b.featured ? 1 : 0) - (a.featured ? 1 : 0)) ||
            ((Number(b.splashes) || 0) - (Number(a.splashes) || 0))
        )
        .slice(0, Math.min(Math.max(Number(maxClips) || 10, 1), 12));

    const maxSeg = Math.min(Math.max(Number(clipDurationSec) || 10, 4), 18);
    montageRunning = true;
    const st = readBroadcastState();
    st.montage = { status: 'building', clipCount: ranked.length, sizeMB: 0, builtAt: null, error: null };
    saveBroadcastState(st);

    const outTmp = `${MONTAGE_FILE}.tmp.mp4`;
    const inputs = [];
    const filterParts = [];
    const concatInputs = [];

    for (let i = 0; i < ranked.length; i++) {
        const clipPath = path.join(CLIPS_DIR, ranked[i].filename);
        const withAudio = await hasAudioStream(clipPath);
        inputs.push('-t', String(maxSeg), '-i', clipPath);
        filterParts.push(
            `[${i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#020b14,fps=30,format=yuv420p,setsar=1[v${i}]`
        );
        if (withAudio) {
            filterParts.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo[a${i}]`);
        } else {
            const dur = Math.min(Number(ranked[i].durationSec) || maxSeg, maxSeg);
            filterParts.push(`anullsrc=channel_layout=stereo:sample_rate=44100:d=${dur}[a${i}]`);
        }
        concatInputs.push(`[v${i}][a${i}]`);
    }

    const filterComplex = `${filterParts.join(';')};${concatInputs.join('')}concat=n=${ranked.length}:v=1:a=1[vout][aout]`;
    const args = [
        '-y',
        ...inputs,
        '-filter_complex', filterComplex,
        '-map', '[vout]',
        '-map', '[aout]',
        '-c:v', 'libx264',
        '-preset', 'veryfast',
        '-crf', '23',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-movflags', '+faststart',
        outTmp
    ];

    execFile('ffmpeg', args, { timeout: 300000 }, (err) => {
        const fresh = readBroadcastState();
        try {
            if (!err && fs.existsSync(outTmp) && fs.statSync(outTmp).size > 4096) {
                fs.renameSync(outTmp, MONTAGE_FILE);
                const stat = fs.statSync(MONTAGE_FILE);
                fresh.montage = {
                    status: 'ready',
                    clipCount: ranked.length,
                    sizeMB: +(stat.size / (1024 * 1024)).toFixed(2),
                    builtAt: new Date().toISOString(),
                    error: null
                };
            } else {
                if (fs.existsSync(outTmp)) try { fs.unlinkSync(outTmp); } catch (_) {}
                fresh.montage = {
                    status: 'error',
                    clipCount: ranked.length,
                    sizeMB: 0,
                    builtAt: null,
                    error: err ? err.message.slice(0, 120) : 'Montage render produced empty output.'
                };
            }
        } catch (e) {
            fresh.montage = { status: 'error', clipCount: ranked.length, sizeMB: 0, builtAt: null, error: e.message };
        }
        saveBroadcastState(fresh);
        montageRunning = false;
    });

    return { status: 'building', clipCount: ranked.length, message: `Compiling top ${ranked.length} jump(s) into Master Highlight Montage...` };
}

function getMontageFile() {
    return fs.existsSync(MONTAGE_FILE) ? MONTAGE_FILE : null;
}

function processTranscodeQueue() {
    if (transcodeRunning || !transcodeQueue.length) return;
    transcodeRunning = true;
    const clipId = transcodeQueue.shift();

    const clips = readClips();
    const clip = clips.find(c => c.id === clipId);
    if (!clip) {
        transcodeRunning = false;
        return processTranscodeQueue();
    }

    const inputPath = path.join(CLIPS_DIR, clip.filename);
    if (!fs.existsSync(inputPath)) {
        transcodeRunning = false;
        return processTranscodeQueue();
    }

    const outName = `${clip.id}.mp4`;
    const outTmp = path.join(CLIPS_DIR, `${clip.id}.opt.mp4`);
    const outFinal = path.join(CLIPS_DIR, outName);

    execFile('ffmpeg', [
        '-y',
        '-i', inputPath,
        '-vf', "scale='min(1280,iw)':-2",
        '-c:v', 'libx264',
        '-preset', 'veryfast',
        '-crf', '24',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-movflags', '+faststart',
        outTmp
    ], { timeout: 180000 }, async (err) => {
        try {
            if (!err && fs.existsSync(outTmp) && fs.statSync(outTmp).size > 2048) {
                const dur = await probeDuration(outTmp);
                fs.renameSync(outTmp, outFinal);
                if (inputPath !== outFinal && fs.existsSync(inputPath)) {
                    try { fs.unlinkSync(inputPath); } catch (_) {}
                }
                const stat = fs.statSync(outFinal);
                const thumbOk = await generateThumbnail(outFinal, clipId);
                const fresh = readClips();
                const idx = fresh.findIndex(c => c.id === clipId);
                if (idx >= 0) {
                    fresh[idx].filename = outName;
                    fresh[idx].mime = 'video/mp4';
                    fresh[idx].sizeMB = +(stat.size / (1024 * 1024)).toFixed(2);
                    if (dur) fresh[idx].durationSec = dur;
                    if (thumbOk) fresh[idx].hasThumb = true;
                    fresh[idx].optimized = true;
                    saveClips(fresh);
                }
            } else {
                if (fs.existsSync(outTmp)) try { fs.unlinkSync(outTmp); } catch (_) {}
                const dur = await probeDuration(inputPath);
                const fresh = readClips();
                const idx = fresh.findIndex(c => c.id === clipId);
                if (idx >= 0 && dur) {
                    fresh[idx].durationSec = dur;
                    saveClips(fresh);
                }
            }
        } catch (_) {}
        transcodeRunning = false;
        processTranscodeQueue();
    });
}

function getChannelSnapshot() {
    const clips = readClips().filter(c => fs.existsSync(path.join(CLIPS_DIR, c.filename)));
    const totalSplashes = clips.reduce((s, c) => s + (Number(c.splashes) || 0), 0);
    const totalDurationSec = clips.reduce((s, c) => s + Math.max(Number(c.durationSec) || 12, 4), 0);

    // Synchronized master broadcast loop cursor across all viewers
    let liveCursor = { index: 0, offsetSec: 0, clipId: null };
    if (clips.length > 0 && totalDurationSec > 0) {
        const loopPos = Math.floor(Date.now() / 1000) % totalDurationSec;
        let acc = 0;
        for (let i = 0; i < clips.length; i++) {
            const d = Math.max(Number(clips[i].durationSec) || 12, 4);
            if (loopPos < acc + d) {
                liveCursor = { index: i, offsetSec: loopPos - acc, clipId: clips[i].id };
                break;
            }
            acc += d;
        }
    }

    const enriched = clips.map(c => {
        const hasThumb = Boolean(c.hasThumb || getThumbFile(c.id));
        return {
            id: c.id,
            title: c.title,
            jumper: c.jumper,
            style: c.style,
            splashes: Number(c.splashes) || 0,
            featured: Boolean(c.featured),
            optimized: Boolean(c.optimized),
            awards: Array.isArray(c.awards) ? c.awards : [],
            judgeScore: c.judgeScore || null,
            durationSec: Number(c.durationSec) || 12,
            sizeMB: c.sizeMB,
            uploadedAt: c.uploadedAt,
            streamUrl: `/api/v1/manu/stream/${c.id}`,
            thumbUrl: hasThumb ? `/api/v1/manu/thumb/${c.id}` : null
        };
    });

    const leaderboard = [...enriched]
        .sort((a, b) => b.splashes - a.splashes || (b.awards.length - a.awards.length) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
        .slice(0, 10);

    const judgeLeaderboard = [...enriched]
        .filter(c => c.judgeScore && typeof c.judgeScore.total === 'number')
        .sort((a, b) => b.judgeScore.total - a.judgeScore.total || b.splashes - a.splashes)
        .slice(0, 10);

    const state = readBroadcastState();
    const hasMontage = Boolean(getMontageFile());
    const montageInfo = {
        ...state.montage,
        status: montageRunning ? 'building' : (hasMontage ? 'ready' : (state.montage.status || 'idle')),
        downloadUrl: hasMontage ? '/api/v1/manu/montage.mp4' : null
    };

    return {
        event: 'Port Waikato Wharf · Manu Bomb Day (VIVA LA RESOLUTION)',
        channel: 'Fluid Motion TV · Live Wharf Broadcast Loop · Deniro 9 First Public Release',
        region: 'Port Waikato · West Coast, New Zealand',
        styles: ALLOWED_STYLES,
        awardsCatalog: DENIRO9_AWARDS,
        maxUploadMB: Math.floor(MAX_UPLOAD_BYTES / (1024 * 1024)),
        clipCount: enriched.length,
        totalSplashes,
        totalDurationSec,
        liveCursor,
        announcement: state.announcement || '',
        heatLabel: state.heatLabel || 'OPEN WHARF WARMUP · DROP YOUR MANU!',
        stateUpdatedAt: state.updatedAt,
        montage: montageInfo,
        shoutouts: listShoutouts(15),
        d9Shops: listD9Shops(),
        storage: checkFreeSpace(),
        leaderboard,
        judgeLeaderboard,
        clips: enriched
    };
}

function handleStreamUpload(req, res) {
    const space = checkFreeSpace();
    if (!space.ok) {
        return res.status(507).json({ error: `Broadcast storage full (${space.availGiB} GiB remaining). Organiser cleanup needed.` });
    }

    const rawName = decodeURIComponent(String(req.headers['x-file-name'] || 'jump.mp4'));
    let ext = path.extname(rawName).toLowerCase();
    const ct = String(req.headers['content-type'] || '').toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
        if (ct.includes('webm')) ext = '.webm';
        else if (ct.includes('quicktime')) ext = '.mov';
        else ext = '.mp4';
    }
    if (!ct.startsWith('video/') && !ct.includes('octet-stream')) {
        return res.status(400).json({ error: 'Please upload a video file (.mp4, .mov, or .webm).' });
    }

    const jumper = sanitizeText(decodeURIComponent(String(req.headers['x-jumper-name'] || '')), 48, 'Wharf Jumper');
    const title = sanitizeText(decodeURIComponent(String(req.headers['x-clip-title'] || '')), 80, `${jumper}'s Manu Bomb`);
    const rawStyle = sanitizeText(decodeURIComponent(String(req.headers['x-bomb-style'] || '')), 32, 'Classic Manu');
    const style = ALLOWED_STYLES.includes(rawStyle) ? rawStyle : 'Classic Manu';

    const id = `manu-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
    const filename = `${id}-raw${ext}`;
    const targetPath = path.join(CLIPS_DIR, filename);

    let received = 0;
    let aborted = false;
    const out = fs.createWriteStream(targetPath);

    function failUpload(code, message) {
        if (aborted) return;
        aborted = true;
        out.destroy();
        try { if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath); } catch (_) {}
        if (!res.headersSent) res.status(code).json({ error: message });
    }

    req.on('data', (chunk) => {
        if (aborted) return;
        received += chunk.length;
        if (received > MAX_UPLOAD_BYTES) {
            return failUpload(413, `Clip exceeds ${Math.floor(MAX_UPLOAD_BYTES / (1024 * 1024))} MB limit. Try trimming to the jump & splash!`);
        }
        if (!out.write(chunk)) {
            req.pause();
            out.once('drain', () => { if (!aborted) req.resume(); });
        }
    });

    req.on('error', () => failUpload(400, 'Upload stream interrupted.'));
    out.on('error', () => failUpload(500, 'Failed writing video to broadcast storage.'));

    req.on('end', () => {
        if (aborted) return;
        out.end(async () => {
            if (received < 1024) {
                return failUpload(400, 'Uploaded video file is empty or too small.');
            }
            const dur = await probeDuration(targetPath);
            const hasThumb = await generateThumbnail(targetPath, id);
            const clip = {
                id,
                filename,
                mime: ext === '.webm' ? 'video/webm' : (ext === '.mov' ? 'video/quicktime' : 'video/mp4'),
                title,
                jumper,
                style,
                splashes: 1,
                featured: false,
                optimized: false,
                hasThumb,
                durationSec: dur || 12,
                sizeMB: +(received / (1024 * 1024)).toFixed(2),
                uploadedAt: new Date().toISOString()
            };
            const clips = readClips();
            clips.push(clip);
            saveClips(clips);

            // Queue background 720p +faststart optimization
            transcodeQueue.push(id);
            processTranscodeQueue();

            res.status(201).json({
                status: 'live',
                message: 'Boom! Your Manu Bomb clip is live in the Looping Master Broadcast!',
                clip: { ...clip, streamUrl: `/api/v1/manu/stream/${id}`, thumbUrl: hasThumb ? `/api/v1/manu/thumb/${id}` : null }
            });
        });
    });
}

function getClipFile(id) {
    const clips = readClips();
    const found = clips.find(c => c.id === String(id || ''));
    if (!found) return null;
    const fullPath = path.join(CLIPS_DIR, found.filename);
    if (!fs.existsSync(fullPath)) return null;
    return { clip: found, fullPath };
}

function cheerClip(id) {
    const clips = readClips();
    const idx = clips.findIndex(c => c.id === String(id || ''));
    if (idx < 0) return null;
    clips[idx].splashes = (Number(clips[idx].splashes) || 0) + 1;
    saveClips(clips);
    return clips[idx];
}

function deleteClip(id) {
    const clips = readClips();
    const idx = clips.findIndex(c => c.id === String(id || ''));
    if (idx < 0) return false;
    const [removed] = clips.splice(idx, 1);
    saveClips(clips);
    const fullPath = path.join(CLIPS_DIR, removed.filename);
    try { if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath); } catch (_) {}
    const thumbPath = path.join(THUMBS_DIR, `${removed.id}.jpg`);
    try { if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath); } catch (_) {}
    return true;
}

function toggleFeatureClip(id) {
    const clips = readClips();
    const idx = clips.findIndex(c => c.id === String(id || ''));
    if (idx < 0) return null;
    clips[idx].featured = !clips[idx].featured;
    saveClips(clips);
    return clips[idx];
}

function recordClipAward(id, awardObj) {
    const clips = readClips();
    const idx = clips.findIndex(c => c.id === String(id || ''));
    if (idx < 0) return null;
    if (!Array.isArray(clips[idx].awards)) clips[idx].awards = [];
    clips[idx].awards.push(awardObj);
    clips[idx].featured = true;
    saveClips(clips);
    return clips[idx];
}

// === OFFICIAL 27-POINT HARMONIC MANU JUDGE SCORECARD (BOOM 1-9 + SPLASH 1-9 + FORM 1-9) ===
function clamp9(v) {
    const n = Math.round(Number(v));
    if (!Number.isFinite(n)) return 5;
    return Math.min(9, Math.max(1, n));
}

function scoreClip(id, { boom, splash, form, judge } = {}) {
    const clips = readClips();
    const idx = clips.findIndex(c => c.id === String(id || ''));
    if (idx < 0) return null;
    const b = clamp9(boom);
    const s = clamp9(splash);
    const f = clamp9(form);
    clips[idx].judgeScore = {
        boom: b,
        splash: s,
        form: f,
        total: b + s + f,
        max: 27,
        judge: sanitizeText(judge, 32, 'Wharf Judge'),
        scoredAt: new Date().toISOString()
    };
    saveClips(clips);
    return clips[idx];
}

// === LOCAL SHOPS BACKING DENIRO 9 (50/50 COMMUNITY TRADE PIONEERS WALL) ===
function readD9Shops() {
    if (!fs.existsSync(SHOPS_FILE)) return [];
    try {
        const arr = JSON.parse(fs.readFileSync(SHOPS_FILE, 'utf8'));
        return Array.isArray(arr) ? arr : [];
    } catch (_) {
        return [];
    }
}

function saveD9Shops(list) {
    atomicWriteJson(SHOPS_FILE, list.slice(-60));
}

function listD9Shops() {
    return readD9Shops().slice().reverse();
}

function addD9Shop({ name, deal, area, verifiedByOrganiser } = {}) {
    const cleanName = sanitizeText(name, 54, '');
    if (cleanName.length < 2) throw new Error('Shop or business name is required.');
    const cleanDeal = sanitizeText(deal, 120, 'Open to 50/50 Cash + Deniro 9 Community Trade!');
    const cleanArea = sanitizeText(area, 40, 'Port Waikato');
    const shops = readD9Shops();
    const existing = shops.findIndex(s => s.name.toLowerCase() === cleanName.toLowerCase());
    if (existing >= 0) {
        shops[existing].deal = cleanDeal;
        shops[existing].area = cleanArea;
        if (verifiedByOrganiser) shops[existing].verified = true;
        shops[existing].updatedAt = new Date().toISOString();
        saveD9Shops(shops);
        return shops[existing];
    }
    const entry = {
        id: `shop-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
        name: cleanName,
        deal: cleanDeal,
        area: cleanArea,
        verified: Boolean(verifiedByOrganiser),
        createdAt: new Date().toISOString()
    };
    shops.push(entry);
    saveD9Shops(shops);
    return entry;
}

function deleteD9Shop(id) {
    const shops = readD9Shops();
    const idx = shops.findIndex(s => s.id === String(id || ''));
    if (idx < 0) return false;
    shops.splice(idx, 1);
    saveD9Shops(shops);
    return true;
}

// === COMMUNITY MESH ISP REGISTRY (Privacy-Safe Public Stats + Private Local/Organiser Roster) ===
function readMeshNodes() {
    if (!fs.existsSync(MESH_DB_FILE)) return [];
    try {
        const arr = JSON.parse(fs.readFileSync(MESH_DB_FILE, 'utf8'));
        return Array.isArray(arr) ? arr : [];
    } catch (_) {
        return [];
    }
}

function saveMeshNodes(nodes) {
    atomicWriteJson(MESH_DB_FILE, nodes);
}

function joinCommunityMesh(body = {}) {
    const name = sanitizeText(body.name, 48, 'Local Supporter');
    const contact = sanitizeText(body.contact, 120, '');
    const rawRole = sanitizeText(body.role, 36, 'Phone / Supporter');
    const role = MESH_ROLES.includes(rawRole) ? rawRole : 'Phone / Supporter';
    const area = sanitizeText(body.area, 48, 'Port Waikato Wharf');
    const connectionType = sanitizeText(body.connectionType, 24, 'mobile');
    const downlinkMbps = Number.isFinite(Number(body.downlinkMbps)) ? +Number(body.downlinkMbps).toFixed(1) : null;
    const pingMs = Number.isFinite(Number(body.pingMs)) && Number(body.pingMs) > 0 ? Math.round(Number(body.pingMs)) : null;
    const source = sanitizeText(body.source, 24, 'manu_upload');

    const nodes = readMeshNodes();
    const dedupKey = (contact || name).toLowerCase();
    const existingIdx = nodes.findIndex(n => ((n.contact || n.name || '').toLowerCase() === dedupKey));

    if (existingIdx >= 0) {
        nodes[existingIdx].role = role;
        nodes[existingIdx].area = area;
        if (contact) nodes[existingIdx].contact = contact;
        if (downlinkMbps !== null) nodes[existingIdx].downlinkMbps = downlinkMbps;
        if (pingMs !== null) nodes[existingIdx].pingMs = pingMs;
        nodes[existingIdx].connectionType = connectionType;
        nodes[existingIdx].lastSeenAt = new Date().toISOString();
        saveMeshNodes(nodes);
        return { updated: true, nodeId: nodes[existingIdx].nodeId, stats: getPublicMeshStats() };
    }

    const nodeId = `MESH-NZ-${String(nodes.length + 1).padStart(3, '0')}`;
    const entry = {
        nodeId,
        name,
        contact: contact || null,
        role,
        area,
        connectionType,
        downlinkMbps,
        pingMs,
        source,
        joinedAt: new Date().toISOString(),
        lastSeenAt: new Date().toISOString()
    };
    nodes.push(entry);
    saveMeshNodes(nodes);
    return { updated: false, nodeId, stats: getPublicMeshStats() };
}

function getPublicMeshStats() {
    const nodes = readMeshNodes();
    const byRole = {};
    for (const r of MESH_ROLES) byRole[r] = 0;
    let pingSum = 0, pingCnt = 0, dlSum = 0, dlCnt = 0;

    for (const n of nodes) {
        byRole[n.role] = (byRole[n.role] || 0) + 1;
        if (typeof n.pingMs === 'number' && n.pingMs > 0) { pingSum += n.pingMs; pingCnt++; }
        if (typeof n.downlinkMbps === 'number' && n.downlinkMbps > 0) { dlSum += n.downlinkMbps; dlCnt++; }
    }

    return {
        network: 'West Coast Community Mesh ISP · Fluid Motion TV',
        gateway: 'portal.fluid.mesh (Dragon 9 Sovereign Edge)',
        totalNodes: nodes.length,
        byRole,
        rooftopRelays: byRole['Home Rooftop Relay'] || 0,
        wharfHosts: byRole['Wharf / Business Host'] || 0,
        offGridNodes: byRole['Solar / Off-Grid Node'] || 0,
        supporters: byRole['Phone / Supporter'] || 0,
        avgPingMs: pingCnt ? Math.round(pingSum / pingCnt) : null,
        avgDownlinkMbps: dlCnt ? +(dlSum / dlCnt).toFixed(1) : null,
        // Strictly public anonymized pulse (never exposes contact details)
        recentNodes: nodes.slice(-12).reverse().map(n => ({
            nodeId: n.nodeId,
            name: n.name,
            role: n.role,
            area: n.area,
            pingMs: n.pingMs,
            joinedAt: n.joinedAt
        }))
    };
}

function getPrivateMeshRoster() {
    return {
        count: readMeshNodes().length,
        members: readMeshNodes()
    };
}

module.exports = {
    STORE_DIR,
    DENIRO9_AWARDS,
    getChannelSnapshot,
    handleStreamUpload,
    getClipFile,
    getThumbFile,
    cheerClip,
    deleteClip,
    toggleFeatureClip,
    recordClipAward,
    scoreClip,
    listD9Shops,
    addD9Shop,
    deleteD9Shop,
    setAnnouncement,
    listShoutouts,
    addShoutout,
    deleteShoutout,
    compileMasterMontage,
    getMontageFile,
    joinCommunityMesh,
    getPublicMeshStats,
    getPrivateMeshRoster
};
