import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

interface ClaimedCredential {
  salt: string;
  hashHex: string;
}

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const SESSION_SECRET: Buffer = process.env.ADMIN_SESSION_SECRET
  ? Buffer.from(process.env.ADMIN_SESSION_SECRET, 'utf8')
  : crypto.randomBytes(32);

let claimedAdmin: ClaimedCredential | null = null;

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

export function getAdminAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvPasscode().length > 0) return 'env';
  if (claimedAdmin !== null) return 'claimed';
  return 'unclaimed';
}

function hashPasscode(passcode: string, salt: string): Buffer {
  return crypto.scryptSync(passcode, salt, 64);
}

export function claimInitialAdminPasscode(passcode: string): boolean {
  if (getAdminAuthMode() !== 'unclaimed') {
    return false;
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hashHex = hashPasscode(passcode, salt).toString('hex');
  claimedAdmin = { salt, hashHex };
  return true;
}

export function verifyAdminPasscode(candidate: string): boolean {
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPasscode).digest();
    return crypto.timingSafeEqual(a, b);
  }

  if (!claimedAdmin) {
    return false;
  }

  const candidateHash = hashPasscode(candidate, claimedAdmin.salt);
  const storedHash = Buffer.from(claimedAdmin.hashHex, 'hex');
  if (candidateHash.length !== storedHash.length) {
    return false;
  }
  return crypto.timingSafeEqual(candidateHash, storedHash);
}

export function issueAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
      jti: crypto.randomBytes(12).toString('hex'),
    }),
    'utf8'
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const a = Buffer.from(sigB64, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin') return false;
    if (typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น กรุณาเข้าสู่ระบบ' });
    return;
  }
  next();
}
