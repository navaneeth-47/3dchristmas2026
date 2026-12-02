'use strict';

/**
 * Leaderboard API for The Last Light of Christmas.
 *
 *   GET  /execute?player=<id>  → { top: [{ name, timeMs }], you: { rank, name, timeMs } | null }
 *   POST /execute              ← { playerId, name, timeMs } (sent as text/plain so browsers skip the CORS preflight)
 *                              → { rank, best, timeMs }
 *
 * Each player id keeps one row: their best (fastest) finishing time.
 */
const catalyst = require('zcatalyst-sdk-node');

const TABLE = 'Leaderboard';
const TOP = 10;
// No honest run of all eight levels is faster than this; anything quicker is rejected.
const MIN_MS = 2 * 60 * 1000;
const MAX_MS = 24 * 60 * 60 * 1000;
const ALLOWED_ORIGINS = [/^https:\/\/3dchristmas2026\.onslate\.in$/, /^https:\/\/[a-z0-9-]+\.onslate\.in$/, /^http:\/\/localhost(:\d+)?$/];
const ID_RE = /^[a-z0-9-]{8,40}$/i;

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

/** Letters, digits, spaces and a little punctuation; no emoji (Data Store can't store them). */
function cleanName(raw) {
	return String(raw || '')
		.normalize('NFKC')
		.replace(/[^\p{L}\p{N} ._'-]/gu, '')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, 20);
}

const unwrap = (rows) => (rows || []).map((r) => r[TABLE]).filter(Boolean);

async function rankOf(zcql, timeMs) {
	const rows = await zcql.executeZCQLQuery(`SELECT COUNT(ROWID) FROM ${TABLE} WHERE time_ms < ${Number(timeMs)}`);
	const first = rows && rows[0] && rows[0][TABLE];
	const count = first ? Number(Object.values(first)[0]) || 0 : 0;
	return count + 1;
}

async function findPlayer(zcql, playerId) {
	const rows = unwrap(await zcql.executeZCQLQuery(`SELECT ROWID, player_name, time_ms FROM ${TABLE} WHERE player_id = '${playerId}'`));
	return rows[0] || null;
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
			const top = unwrap(await zcql.executeZCQLQuery(`SELECT player_name, time_ms FROM ${TABLE} ORDER BY time_ms ASC, ROWID ASC LIMIT 0, ${TOP}`)).map(
				(r) => ({ name: r.player_name, timeMs: Number(r.time_ms) }),
			);
			let you = null;
			const player = url.searchParams.get('player') || '';
			if (ID_RE.test(player)) {
				const row = await findPlayer(zcql, player);
				if (row) you = { name: row.player_name, timeMs: Number(row.time_ms), rank: await rankOf(zcql, row.time_ms) };
			}
			return send(res, 200, { top, you });
		}

		if (req.method === 'POST') {
			const body = await readBody(req);
			const playerId = String(body.playerId || '');
			const name = cleanName(body.name);
			const timeMs = Math.round(Number(body.timeMs));
			if (!ID_RE.test(playerId)) return send(res, 400, { error: 'bad player id' });
			if (!name) return send(res, 400, { error: 'name required' });
			if (!Number.isFinite(timeMs) || timeMs < MIN_MS || timeMs > MAX_MS) return send(res, 400, { error: 'time out of range' });

			const table = app.datastore().table(TABLE);
			const existing = await findPlayer(zcql, playerId);
			let best = timeMs;
			if (!existing) {
				await table.insertRow({ player_id: playerId, player_name: name, time_ms: timeMs });
			} else if (timeMs < Number(existing.time_ms)) {
				await table.updateRow({ ROWID: existing.ROWID, player_name: name, time_ms: timeMs });
			} else {
				best = Number(existing.time_ms);
				if (existing.player_name !== name) await table.updateRow({ ROWID: existing.ROWID, player_name: name });
			}
			return send(res, 200, { rank: await rankOf(zcql, best), best, timeMs });
		}

		return send(res, 405, { error: 'method not allowed' });
	} catch (err) {
		console.error(err);
		return send(res, 500, { error: 'server error' });
	}
};
