import {
  readJsonBody,
  safeEqual,
  sendJson,
  signAdminToken,
  verifyAdminRequest,
} from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const auth = verifyAdminRequest(req);
    if (!auth.ok) {
      return sendJson(res, 401, { authenticated: false, error: auth.error });
    }
    return sendJson(res, 200, { authenticated: true, username: auth.user.username });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const body = await readJsonBody(req);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    const expectedUser = process.env.ADMIN_USERNAME || 'nilushka';
    const expectedPass = process.env.ADMIN_PASSWORD;

    if (!expectedPass) {
      return sendJson(res, 500, {
        error: 'ADMIN_PASSWORD is not configured in environment variables.',
      });
    }

    if (!safeEqual(username, expectedUser) || !safeEqual(password, expectedPass)) {
      return sendJson(res, 401, { error: 'Invalid username or password.' });
    }

    const token = signAdminToken(username);
    return sendJson(res, 200, { token, username });
  } catch (error) {
    return sendJson(res, 400, { error: error.message || 'Invalid login request.' });
  }
}
