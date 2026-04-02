import { readFileSync } from 'fs';
import { join } from 'path';

export const ABAY_EMAIL_BRAND = {
  colors: {
    primary: '#024561',
    primaryDark: '#033954',
    teal: '#4FA2AB',
    gold: '#DCA55A',
    pageBackground: '#F6F8F9',
    cardBackground: '#FFFFFF',
    softBackground: '#EEF4F5',
    border: '#D7E2E5',
    titleText: '#103244',
    bodyText: '#243844',
    mutedText: '#667985',
  },
  logoCid: 'abay-bank-logo',
} as const;

export type EmailAttachmentAsset = {
  filename: string;
  content: Buffer;
  contentType: string;
  cid?: string;
};

export function loadAbayLogoAsset(repoRoot: string): EmailAttachmentAsset | null {
  try {
    const logoPath = join(repoRoot, 'assets', 'abay-bank-logo.png');
    return {
      filename: 'abay-bank-logo.png',
      content: readFileSync(logoPath),
      contentType: 'image/png',
      cid: ABAY_EMAIL_BRAND.logoCid,
    };
  } catch {
    return null;
  }
}

export function buildAbayLogoFallbackDataUrl() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="28" fill="#ffffff"/>
      <text x="60" y="56" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#024561">ABAY</text>
      <text x="60" y="80" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#4FA2AB">BANK</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
