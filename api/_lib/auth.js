import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'artofict-dev-fallback-secret';
}

export function safeEqual(a = '', b = '') {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signAdminToken(username) {
  return jwt.sign({ username, role: 'admin' }, getJwtSecret(), { expiresIn: '12h' });
}

export function verifyAdminRequest(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { ok: false, error: 'Missing or invalid authorization token.' };
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    return { ok: true, user: decoded };
  } catch {
    return { ok: false, error: 'Session expired or invalid token. Please log in again.' };
  }
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}
