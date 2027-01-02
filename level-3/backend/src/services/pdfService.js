import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { decryptQrCredential } from './qrCodeService.js';

async function addTicketPage(doc, ticket, match, credentials) {
  doc.addPage({ size: 'A4', margin: 48 });
  doc.rect(48, 48, 499, 746).fill('#f3f1eb');
  doc.fillColor('#151515').font('Helvetica-Bold').fontSize(28).text('Pitchly', 72, 78);
  doc.fillColor('#6b6b63').font('Helvetica');
  doc.fontSize(10).text('DEMO TICKET — Not valid for real-world admission', 72, 116);

  doc.fillColor('#151515').font('Helvetica-Bold').fontSize(18).text(match?.competition || 'Football Match', 72, 150);
  doc.fontSize(24).text(`${match?.homeTeam?.name || ticket.matchSnapshot?.homeTeam || ''} vs ${match?.awayTeam?.name || ticket.matchSnapshot?.awayTeam || ''}`, 72, 185, { width: 451 });
  doc.font('Helvetica').fontSize(12).fillColor('#4d4d47');
  doc.text(match?.stadium || 'Stadium', 72, 235);
  doc.text(match?.location || '', 72, 255);
  const kickoff = match?.kickoffAt ? new Date(match.kickoffAt) : null;
  doc.text(kickoff ? kickoff.toLocaleString('en-NG', { timeZone: 'Africa/Lagos' }) : '', 72, 275);

  doc.font('Helvetica-Bold').fillColor('#151515').fontSize(12).text('ATTENDEE', 72, 330);
  doc.fontSize(16).text(`${ticket.attendeeFirstName} ${ticket.attendeeLastName}`, 72, 350);
  doc.fontSize(12).text(`Category: ${ticket.categoryName}`, 72, 378);
  doc.text(`Reference: ${ticket.ticketReference}`, 72, 398);
  doc.fillColor('#00854a').text(ticket.ticketStatus, 72, 418);

  const credential = credentials.get(ticket._id.toString()) || decryptQrCredential(ticket);
  const qrDataUrl = await QRCode.toDataURL(credential, { width: 220, margin: 2, errorCorrectionLevel: 'H' });
  doc.image(qrDataUrl, 336, 320, { width: 170, height: 170 });

  doc.fillColor('#151515').font('Helvetica-Bold').fontSize(12).text('Admission instructions', 72, 500);
  doc.font('Helvetica').fillColor('#4d4d47').fontSize10();
  doc.fontSize(11).text('Present this QR code at the authorized demonstration entry point. Do not share your credential. This ticket is for demonstration only.', 72, 520, { width: 451 });
  doc.moveTo(72, 610).lineTo(523, 610).dash(5, { space: 5 }).stroke();
  doc.undash();
  doc.fillColor('#151515').font('Helvetica-Bold').fontSize(10).text(`Ticket ${ticket.attendeePosition}`, 72, 630);
  doc.font('Helvetica').text('Pitchly — Football experiences, your way.', 72, 650);
}

export async function createTicketPdf(tickets, match, credentials = new Map()) {
  const doc = new PDFDocument({ size: 'A4', margin: 48, info: { Title: 'Pitchly Digital Ticket', Author: 'Pitchly', Subject: 'Demonstration Ticket' } });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  const done = new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  if (!tickets.length) doc.addPage();
  for (const ticket of tickets) await addTicketPage(doc, ticket, match, credentials);
  doc.end();
  return done;
}

export async function createReceiptPdf({ payment, purchase, customer }) {
  const doc = new PDFDocument({ size: 'A4', margin: 48 });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  const done = new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  doc.fillColor('#151515').font('Helvetica-Bold').fontSize(28).text('Pitchly', 48, 48);
  doc.fontSize(12).text('SIMULATED PAYMENT RECEIPT', 48, 88);
  doc.fillColor('#6b6b63').font('Helvetica').fontSize(10).text('No real financial transaction occurred.', 48, 108);

  doc.fillColor('#151515').fontSize(12).text(`Receipt: ${payment.paymentReference}`, 48, 150);
  doc.text(`Customer: ${customer.firstName} ${customer.lastName}`, 48, 172);
  doc.text(`Date: ${new Date(payment.paidAt || payment.createdAt).toLocaleString('en-NG')}`, 48, 194);
  doc.text(`Purchase: ${payment.paymentType === 'PITCH_BOOKING' ? 'Football pitch reservation' : 'Match ticket order'}`, 48, 216);
  doc.text(`Payment method: ${payment.paymentMethod}`, 48, 238);
  doc.text(`Status: ${payment.status}`, 48, 260);

  doc.moveTo(48, 300).lineTo(547, 300).stroke();
  doc.font('Helvetica-Bold').text('ITEM', 48, 324);
  doc.text('AMOUNT', 470, 324);
  doc.font('Helvetica').text(purchase.description, 48, 350);
  doc.text(`₦${(payment.amountMinor / 100).toLocaleString('en-NG')}`, 470, 350);
  doc.moveTo(48, 390).lineTo(547, 390).stroke();
  doc.font('Helvetica-Bold').fontSize(16).text(`Total: ₦${(payment.amountMinor / 100).toLocaleString('en-NG')}`, 48, 410);
  doc.end();
  return done;
}
