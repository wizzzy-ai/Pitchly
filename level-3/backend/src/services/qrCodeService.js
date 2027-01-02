import crypto from 'node:crypto';

const credentialKey = () => {
  const secret = process.env.QR_TICKET_SECRET || process.env.JWT_SECRET;
  if (!secret) throw new Error('QR ticket encryption secret is not configured');
  return crypto.createHash('sha256').update(secret).digest();
};

export function createQrCredential() {
  return `PTLQR-${crypto.randomBytes(32).toString('base64url')}`;
}

export function hashQrCredential(credential) {
  return crypto.createHash('sha256').update(credential).digest('hex');
}

export function encryptQrCredential(credential) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', credentialKey(), iv);
  const encrypted = Buffer.concat([cipher.update(credential, 'utf8'), cipher.final()]);
  return {
    encrypted: encrypted.toString('base64url'),
    iv: iv.toString('base64url'),
    tag: cipher.getAuthTag().toString('base64url'),
  };
}

export function decryptQrCredential(ticket) {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    credentialKey(),
    Buffer.from(ticket.qrCredentialIv, 'base64url'),
  );
  decipher.setAuthTag(Buffer.from(ticket.qrCredentialTag, 'base64url'));
  return Buffer.concat([
    decipher.update(Buffer.from(ticket.qrCredentialEncrypted, 'base64url')),
    decipher.final(),
  ]).toString('utf8');
}
