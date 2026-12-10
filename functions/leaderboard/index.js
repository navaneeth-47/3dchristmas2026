'use strict';

/**
 * Leaderboard API for The Last Light of Christmas.
 *
 *   GET    /execute?player=<id>   → { top: [{ name, timeMs, you? }], you: { rank, name, timeMs } | null }
 *                                   (`you: true` marks the asking player's own row; ids are never sent)
 *   POST   /execute               ← { action: 'start', playerId }            → { runId }
 *   POST   /execute               ← { runId, playerId, name, timeMs }        → { rank, best, timeMs }
 *
 * POST bodies are sent as text/plain so browsers skip the CORS preflight.
 *
 * Every game asks for a run when it starts. The server keeps the run's start time, so a finishing
 * time can't be longer-than-real-life short: a time is accepted only if at least that much real time
 * has passed since the run started. Each run is used once; sending it again returns the first answer
 * (so client retries never double-submit). Each player id keeps one row: their best time.
 */
const catalyst = require('zcatalyst-sdk-node');

const TABLE = 'Leaderboard';
const RUNS = 'Runs';
const TOP = 10;
// No honest run of all eight levels is faster than this (real players' best is about 4:10; kept well
// below that so a fast replay is never refused).
const MIN_MS = 2.5 * 60 * 1000;
// A run left open for days still counts (closing the tab doesn't stop the clock), up to a month.
const MAX_MS = 30 * 24 * 60 * 60 * 1000;
// The game asks for its run as the game starts, but the request can land a little late (retries
// under load), so the game's own clock may run slightly ahead of the server's.
const START_SLACK_MS = 2 * 60 * 1000;
// New runs allowed in RATE_WINDOW_MS. Each player (the random id the game keeps in local storage)
// gets a few: one game takes at least MIN_MS, so a real player never needs more. The id is chosen by
// the browser, so a script could invent a new one for every request; the much higher per-IP ceiling
// stops that flood while still letting a whole office, which shares one address, play at once.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RUNS_PER_PLAYER = 10;
const RUNS_PER_IP = 10000;
const ALLOWED_ORIGINS = [/^https:\/\/3dchristmas2026\.onslate\.in$/, /^https:\/\/[a-z0-9-]+\.onslate\.in$/, /^http:\/\/localhost(:\d+)?$/];
const ID_RE = /^[a-z0-9-]{8,40}$/i;
const ROWID_RE = /^\d{1,20}$/;

function cors(req, res) {
	const origin = req.headers.origin || '';
	if (ALLOWED_ORIGINS.some((re) => re.test(origin))) {
		res.setHeader('Access-Control-Allow-Origin', origin);
		res.setHeader('Vary', 'Origin');
		res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
		res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
	}
}

function send(res, status, data) {
	res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
	res.end(JSON.stringify(data));
}

function readBody(req) {
	return new Promise((resolve) => {
		if (req.body && typeof req.body === 'object') return resolve(req.body);
		if (typeof req.body === 'string') {
			try { return resolve(JSON.parse(req.body)); } catch { return resolve({}); }
		}
		let data = '';
		req.on('data', (c) => { data += c; if (data.length > 4096) req.destroy(); });
		req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); } });
		req.on('error', () => resolve({}));
	});
}

/**
 * Letters (with their accents and vowel signs), digits, spaces and a little punctuation.
 * No emoji: Data Store can't store them.
 */
function cleanName(raw) {
	return String(raw || '')
		.normalize('NFKC')
		.replace(/[‘’ʼ]/g, "'")
		.replace(/[^\p{L}\p{M}\p{N} ._'-]/gu, '')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, 20)
		.trim();
}

/** The caller's IP address, only if it looks like one (it goes into a ZCQL query). */
function clientIp(req) {
	const raw = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || '');
	const ip = raw.split(',')[0].trim();
	return /^[0-9a-f.:]{3,45}$/i.test(ip) ? ip : '';
}

const unwrap = (rows, table = TABLE) => (rows || []).map((r) => r[table]).filter(Boolean);

async function count(zcql, query, table) {
	const rows = await zcql.executeZCQLQuery(query);
	const first = rows && rows[0] && rows[0][table];
	return first ? Number(Object.values(first)[0]) || 0 : 0;
}

const rankOf = async (zcql, timeMs) => (await count(zcql, `SELECT COUNT(ROWID) FROM ${TABLE} WHERE time_ms < ${Number(timeMs)}`, TABLE)) + 1;

async function findPlayer(zcql, playerId) {
	const rows = unwrap(await zcql.executeZCQLQuery(`SELECT ROWID, player_name, time_ms FROM ${TABLE} WHERE player_id = '${playerId}'`));
	return rows[0] || null;
}

async function startRun(app, zcql, req, res, playerId) {
	const ip = clientIp(req);
	const now = Date.now();
	const since = now - RATE_WINDOW_MS;
	const [byPlayer, byIp] = await Promise.all([
		count(zcql, `SELECT COUNT(ROWID) FROM ${RUNS} WHERE player_id = '${playerId}' AND started_at > ${since}`, RUNS),
		ip ? count(zcql, `SELECT COUNT(ROWID) FROM ${RUNS} WHERE ip = '${ip}' AND started_at > ${since}`, RUNS) : 0,
	]);
	if (byPlayer >= RUNS_PER_PLAYER || byIp >= RUNS_PER_IP) return send(res, 429, { error: 'too many new games, try again in a few minutes' });
	const row = await app.datastore().table(RUNS).insertRow({ player_id: playerId, ip, started_at: now });
	return send(res, 200, { runId: String(row.ROWID) });
}

async function submit(app, zcql, res, body) {
	const playerId = String(body.playerId || '');
	const runId = String(body.runId || '');
	const name = cleanName(body.name);
	const timeMs = Math.round(Number(body.timeMs));
	if (!ID_RE.test(playerId)) return send(res, 400, { error: 'bad player id' });
	if (!ROWID_RE.test(runId)) return send(res, 400, { error: 'bad run id' });
	if (!name) return send(res, 400, { error: 'name required' });
	if (!Number.isFinite(timeMs) || timeMs < 0 || timeMs > MAX_MS) return send(res, 400, { error: 'time out of range' });

	const run = unwrap(await zcql.executeZCQLQuery(`SELECT ROWID, player_id, started_at, submitted_ms FROM ${RUNS} WHERE ROWID = ${runId}`), RUNS)[0];
	if (!run || run.player_id !== playerId) return send(res, 400, { error: 'unknown run' });

	const table = app.datastore().table(TABLE);
	const existing = await findPlayer(zcql, playerId);
	// Already sent (a retry after a lost answer): answer the same way, change nothing.
	if (run.submitted_ms != null && run.submitted_ms !== '') {
		const best = existing ? Number(existing.time_ms) : Number(run.submitted_ms);
		return send(res, 200, { rank: await rankOf(zcql, best), best, timeMs: Number(run.submitted_ms) });
	}
	const elapsed = Date.now() - Number(run.started_at);
	if (timeMs > elapsed + START_SLACK_MS) return send(res, 400, { error: 'time longer than the run' });
	// The time that counts is the server's own: real time since the run started, so closing the tab
	// or claiming less doesn't take time off. The game's clock counts instead when it is longer
	// (the run was opened a little after the game started).
	const counted = Math.round(Math.max(timeMs, elapsed));
	if (counted < MIN_MS || counted > MAX_MS) return send(res, 400, { error: 'time out of range' });

	await app.datastore().table(RUNS).updateRow({ ROWID: run.ROWID, submitted_ms: counted });
	let best = counted;
	if (!existing) {
		await table.insertRow({ player_id: playerId, player_name: name, time_ms: counted });
	} else if (counted < Number(existing.time_ms)) {
		await table.updateRow({ ROWID: existing.ROWID, player_name: name, time_ms: counted });
	} else {
		best = Number(existing.time_ms);
		if (existing.player_name !== name) await table.updateRow({ ROWID: existing.ROWID, player_name: name });
	}
	return send(res, 200, { rank: await rankOf(zcql, best), best, timeMs: counted });
}

module.exports = async (req, res) => {
	cors(req, res);
	if (req.method === 'OPTIONS') {
		res.writeHead(204);
		return res.end();
	}
	try {
		const app = catalyst.initialize(req, { scope: 'admin' });
		const zcql = app.zcql();
		const url = new URL(req.url, 'http://x');

		if (req.method === 'GET') {
			const player = url.searchParams.get('player') || '';
			const top = unwrap(await zcql.executeZCQLQuery(`SELECT player_id, player_name, time_ms FROM ${TABLE} ORDER BY time_ms ASC, ROWID ASC LIMIT 0, ${TOP}`)).map(
				(r) => (player && r.player_id === player ? { name: r.player_name, timeMs: Number(r.time_ms), you: true } : { name: r.player_name, timeMs: Number(r.time_ms) }),
			);
			let you = null;
			if (ID_RE.test(player)) {
				const row = await findPlayer(zcql, player);
				if (row) you = { name: row.player_name, timeMs: Number(row.time_ms), rank: await rankOf(zcql, row.time_ms) };
			}
			return send(res, 200, { top, you });
		}

		if (req.method === 'POST') {
			const body = await readBody(req);
			if (body.action === 'start') {
				const playerId = String(body.playerId || '');
				if (!ID_RE.test(playerId)) return send(res, 400, { error: 'bad player id' });
				return startRun(app, zcql, req, res, playerId);
			}
			return submit(app, zcql, res, body);
		}

		return send(res, 405, { error: 'method not allowed' });
	} catch (err) {
		console.error(err);
		return send(res, 500, { error: 'server error' });
	}
};
