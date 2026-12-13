import { jsPDF } from 'jspdf';
import type { RegistrationRecord } from '../types';

export const LOGO_PATH = '/assets/aistudio/2383488622054914bb2773800ba7bfa8_67237b3c.png';
const WHATSAPP_INTERNATIONAL_NUMBER = '201201847164';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function renderInvitationCard(registration: RegistrationRecord): Promise<string> {
  const width = 1600;
  const height = 960;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  // Ensure fonts are ready before drawing text onto canvas
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Deep royal navy backdrop matching the FASLa logo
  const bgGradient = ctx.createRadialGradient(
    width * 0.25,
    height * 0.25,
    80,
    width * 0.5,
    height * 0.5,
    width * 0.85,
  );
  bgGradient.addColorStop(0, '#0f387d');
  bgGradient.addColorStop(0.55, '#092860');
  bgGradient.addColorStop(1, '#051a42');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let gx = 80; gx < width; gx += 160) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 80; gy < height; gy += 160) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // Outer gold-tinted hairline frame
  drawRoundedRect(ctx, 44, 44, width - 88, height - 88, 28);
  ctx.strokeStyle = 'rgba(217, 167, 90, 0.48)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner subtle white hairline frame
  drawRoundedRect(ctx, 60, 60, width - 120, height - 120, 20);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Left Brand Showcase Panel with FASLa Logo blended cleanly
  const leftPanelX = 96;
  const leftPanelY = 96;
  const leftPanelW = 450;
  const leftPanelH = height - 192;

  drawRoundedRect(ctx, leftPanelX, leftPanelY, leftPanelW, leftPanelH, 20);
  ctx.fillStyle = '#082860';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  try {
    const logo = await loadImage(LOGO_PATH);
    const targetW = 410;
    const targetH = (logo.height / logo.width) * targetW;
    const logoX = leftPanelX + (leftPanelW - targetW) / 2;
    const logoY = leftPanelY + 86;
    ctx.drawImage(logo, logoX, logoY, targetW, targetH);
  } catch {
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 64px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FASLa', leftPanelX + leftPanelW / 2, leftPanelY + 220);
  }

  // Left panel bottom cohort note
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d9a75a';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('6-MONTH ELITE PROGRAM', leftPanelX + leftPanelW / 2, leftPanelY + 460);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Invitation-Only Admission', leftPanelX + leftPanelW / 2, leftPanelY + 505);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.moveTo(leftPanelX + 56, leftPanelY + 555);
  ctx.lineTo(leftPanelX + leftPanelW - 56, leftPanelY + 555);
  ctx.stroke();

  ctx.fillStyle = 'rgba(199, 214, 244, 0.85)';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('650 Exclusive Passes Worldwide', leftPanelX + leftPanelW / 2, leftPanelY + 605);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Fluent English in 6 Months', leftPanelX + leftPanelW / 2, leftPanelY + 645);

  // Right Invitation Details Area
  const rightX = 600;
  const rightMaxW = width - rightX - 104;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#d9a75a';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('EXCLUSIVE INVITATION PASS · ELITE COHORT', rightX, 148);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 52px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Welcome to FASLa', rightX, 214);

  ctx.fillStyle = 'rgba(199, 214, 244, 0.9)';
  ctx.font = '400 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Your official invitation to achieve fluent English in 6 months.',
    rightX,
    258,
  );

  // Divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rightX, 294);
  ctx.lineTo(rightX + rightMaxW, 294);
  ctx.stroke();

  // Attendee Full Name
  ctx.fillStyle = 'rgba(199, 214, 244, 0.72)';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('INVITED PARTICIPANT', rightX, 344);

  let nameFontSize = 48;
  ctx.font = `700 ${nameFontSize}px "Plus Jakarta Sans", sans-serif`;
  while (ctx.measureText(registration.fullName).width > rightMaxW && nameFontSize > 28) {
    nameFontSize -= 2;
    ctx.font = `700 ${nameFontSize}px "Plus Jakarta Sans", sans-serif`;
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillText(registration.fullName, rightX, 404);

  // Level & Email subline
  ctx.fillStyle = 'rgba(199, 214, 244, 0.85)';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Track: ${registration.englishLevel}   ·   ${registration.email}`,
    rightX,
    448,
  );

  // Highlighted Code + Course Date Boxes
  const cardY = 500;
  const boxH = 164;
  const gap = 28;
  const codeBoxW = 500;
  const dateBoxW = rightMaxW - codeBoxW - gap;

  // Unique Code Box
  drawRoundedRect(ctx, rightX, cardY, codeBoxW, boxH, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 167, 90, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#d9a75a';
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('UNIQUE INVITATION CODE', rightX + 30, cardY + 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px "JetBrains Mono", monospace';
  ctx.fillText(registration.code, rightX + 30, cardY + 114);

  // Course Start Date Box
  const dateBoxX = rightX + codeBoxW + gap;
  drawRoundedRect(ctx, dateBoxX, cardY, dateBoxW, boxH, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = 'rgba(199, 214, 244, 0.78)';
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('COURSE START DATE', dateBoxX + 30, cardY + 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(registration.courseDate, dateBoxX + 30, cardY + 112);

  // Bottom Activation Instruction Bar (no phone number printed)
  const footerY = 716;
  drawRoundedRect(ctx, rightX, footerY, rightMaxW, 132, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.fillStyle = '#08255a';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('INVITATION ACTIVATION REQUIRED', rightX + 30, footerY + 48);

  ctx.fillStyle = '#334155';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Present this exclusive invitation card via official WhatsApp to activate your seat.',
    rightX + 30,
    footerY + 88,
  );

  return canvas.toDataURL('image/png', 1.0);
}

export function downloadInvitationPdf(registration: RegistrationRecord, imageDataUrl: string): void {
  // Landscape A5/Presentation PDF matched cleanly to the 1600x960 card ratio
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [1600, 960],
  });

  pdf.addImage(imageDataUrl, 'PNG', 0, 0, 1600, 960, undefined, 'FAST');
  pdf.save(`FASLa-Invitation-${registration.code}.pdf`);
}

export function downloadInvitationImage(registration: RegistrationRecord, imageDataUrl: string): void {
  const link = document.createElement('a');
  link.href = imageDataUrl;
  link.download = `FASLa-Invitation-${registration.code}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function dataUrlToPngBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

export function buildWhatsAppActivationMessage(registration: RegistrationRecord): string {
  return [
    'Hello FASLa Team,',
    '',
    'I have registered for the 6-Month Elite English Mastery Course starting on December 25.',
    'Please activate my exclusive invitation pass:',
    '',
    `Full Name: ${registration.fullName}`,
    `Unique Invitation Code: ${registration.code}`,
    `English Level: ${registration.englishLevel}`,
    `Phone Number: ${registration.phone}`,
    `Email: ${registration.email}`,
    `Course Start Date: ${registration.courseDate}`,
    '',
    'I am attaching my personalized invitation card image to complete activation.',
  ].join('\n');
}

export function buildWhatsAppActivationUrl(registration: RegistrationRecord): string {
  const message = buildWhatsAppActivationMessage(registration);
  return `https://wa.me/${WHATSAPP_INTERNATIONAL_NUMBER}?text=${encodeURIComponent(message)}`;
}
