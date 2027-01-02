import crypto from 'node:crypto';

export function createBookingReference() {
  return `PTL-BK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}
