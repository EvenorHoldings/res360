/** Official operator and contact details. Res360 is a trading brand of Evenor Holdings (Pty) Ltd. */
export const COMPANY = {
  legalName: 'Evenor Holdings (Pty) Ltd', cipc: 'K2025/717968', country: 'South Africa',
  address: '1st Floor, Cape Dahlia, 80 Coral Road, West Beach, Cape Town, 7441, South Africa',
  website: 'https://www.evenor.org', email: 'info@evenor.org', phone: '+27 81 540 2781',
} as const;
export const SUPPORT = { website: 'https://www.res360.org', email: 'hello@res360.org', phone: '+27 78 234 0831' } as const;
export const DISCLOSURE = `Res360 is a student accommodation discovery and advertising platform operated by ${COMPANY.legalName}, a company registered in South Africa under CIPC registration number ${COMPANY.cipc}.`;
export const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
