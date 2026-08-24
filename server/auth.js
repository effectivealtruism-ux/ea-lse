// Minimal signed-token admin auth. The password gates issuing a token;
// the token (not the password) is what's sent on subsequent admin requests.
import crypto from 'node:crypto';

const SECRET = process.env.ADMIN_TOKEN_SECRET;
const TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function getSecret() {
  if (!SECRET) {
    throw new Error(
      'ADMIN_TOKEN_SECRET is not set. Add it to your .env file (see .env.example).'
    );
  }
  return SECRET;
}

export function issueToken() {
  const expires = Date.now() + TTL_MS;
  const payload = String(expires);
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  return Buffer.from(`${payload}.${sig}`).toString('base64url');
}

export function verifyToken(token) {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf-8');
    const [payload, sig] = decoded.split('.');
    if (!payload || !sig) return false;
    const expected = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return false;
    }
    return Number(payload) > Date.now();
  } catch {
    return false;
  }
}
