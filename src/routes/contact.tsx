import { createFileRoute, Link } from '@tanstack/react-router';
import { PageBody } from '@/components/SiteFrame';
import { pageHead } from '@/lib/page-head';
import { COMPANY, SUPPORT, tel } from '@/data/company';

export const Route = createFileRoute('/contact')({
  head: () => pageHead('Contact Us | Res360', 'Contact Res360 customer support or the operating company, Evenor Holdings (Pty) Ltd.', '/contact'),
  component: () => <PageBody title="Contact Us">
    <h2 className="text-xl font-bold">Res360 customer support</h2>
    <p>For listings, accounts, reports and general questions.</p>
    <ul className="space-y-1"><li>Email: <a className="underline" href={`mailto:${SUPPORT.email}`}>{SUPPORT.email}</a></li><li>Telephone: <a className="underline" href={tel(SUPPORT.phone)}>{SUPPORT.phone}</a></li><li>Website: <a className="underline" href={SUPPORT.website}>www.res360.org</a></li></ul>
    <p>Many answers are on our <Link to="/help" className="underline">Help page</Link>. To report a suspicious listing, use the <Link to="/safety" className="underline">Safety Centre</Link>. To ask us to delete your data, email support with the subject "Delete my data".</p>
    <h2 className="pt-4 text-xl font-bold">Operating company</h2>
    <p>{COMPANY.legalName} · CIPC registration {COMPANY.cipc}</p>
    <ul className="space-y-1"><li>Email: <a className="underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li><li>Telephone: <a className="underline" href={tel(COMPANY.phone)}>{COMPANY.phone}</a></li><li>Website: <a className="underline" href={COMPANY.website} target="_blank" rel="noopener noreferrer">www.evenor.org</a></li><li>Head office: {COMPANY.address}</li></ul>
    <p className="text-sm">Investors can request the data room on the <Link to="/pitch" className="underline">Pitch page</Link>.</p>
  </PageBody>,
});
