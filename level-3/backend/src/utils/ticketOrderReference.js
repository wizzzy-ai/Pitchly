import crypto from 'node:crypto';

export function createTicketOrderReference() {
  return `PTL-ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}
