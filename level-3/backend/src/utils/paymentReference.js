import crypto from 'node:crypto';

export function createPaymentReference() {
  return `PTL-PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}
