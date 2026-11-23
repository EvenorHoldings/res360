import { createFileRoute, Link } from '@tanstack/react-router';
import { PageBody } from '@/components/SiteFrame';
import { pageHead } from '@/lib/page-head';
import { COMPANY, SUPPORT } from '@/data/company';
import { usePublicSettings, formatLegalDate } from '@/hooks/use-public-settings';

const S = ({ t, children }: { t: string; children: React.ReactNode }) => <section className="space-y-2"><h2 className="text-xl font-bold">{t}</h2>{children}</section>;

export const Route = createFileRoute('/terms')({
  head: () => pageHead('Terms & Conditions | Res360', 'Terms and conditions for using the Res360 student accommodation platform.', '/terms'),
  component: Terms,
});

function Terms() {
  const st = usePublicSettings();
  return <PageBody title="Terms & Conditions">
    <p className="text-sm text-muted-foreground">Last updated {formatLegalDate(st.legal_last_updated) || '23 November 2026'}</p>
    <S t="1. Who we are"><p>Res360 is a trading brand of {COMPANY.legalName} (CIPC {COMPANY.cipc}), {COMPANY.address}. "We" and "Res360" refer to {COMPANY.legalName} operating the Res360 platform.</p></S>
    <S t="2. Platform purpose and permitted use"><p>Res360 is a discovery and advertising platform that helps students find accommodation and helps providers advertise it. You may use it only for lawful, personal accommodation search or genuine advertising of accommodation you are entitled to offer.</p></S>
    <S t="3. Student responsibilities"><p>Verify prices, availability, property condition and the provider's identity and authority before paying or signing. View the property where possible, ask for a written rental agreement, and never pay a person you cannot verify.</p></S>
    <S t="4. Landlord and provider responsibilities"><p>Providers must own the property or be authorised to advertise it, supply accurate and current information (including full rent, deposit and any other fees), keep availability up to date, comply with applicable law including housing, consumer and anti-discrimination law, and respond honestly to students.</p></S>
    <S t="5. Listing accuracy and availability"><p>Listings are supplied by providers or published directories. We review listings before publication but do not guarantee their accuracy, availability, safety or suitability. Listings that are not reconfirmed may be hidden.</p></S>
    <S t="6. Accounts and prohibited activity"><p>Keep your login details secure and give accurate information. You must not post false, misleading, discriminatory or unlawful content; impersonate others; request payments for accommodation you cannot provide; scrape or misuse the platform; or harass other users.</p></S>
    <S t="7. Reporting and removal"><p>Anyone can report a suspicious listing through the <Link to="/safety" className="underline">Safety Centre</Link>. We may request more information, suspend, reject or remove listings or accounts that appear misleading, unsafe or in breach of these terms.</p></S>
    <S t="8. No payments or agency services"><p>Res360 does not collect rent or deposits, negotiate or sign leases, manage property, or make tenant screening decisions. Rental agreements are made directly between students and providers.</p></S>
    <S t="9. Limitation of liability"><p>To the extent permitted by law, including the Consumer Protection Act, Res360 is not liable for loss arising from agreements between users, from third-party listing information, or from a property's condition or availability. Nothing in these terms limits rights you cannot lawfully waive.</p></S>
    <S t="10. Intellectual property"><p>The Res360 name, design and software belong to {COMPANY.legalName}. Providers grant us a licence to display the content and photos they submit for the purpose of operating the platform, and confirm they have the right to do so.</p></S>
    <S t="11. Disputes"><p>Disputes about a rental belong between the student and provider; the Rental Housing Tribunal in your province may assist. For complaints about the platform, contact <a className="underline" href={`mailto:${SUPPORT.email}`}>{SUPPORT.email}</a> and we will try to resolve them promptly.</p></S>
    <S t="12. Governing law"><p>These terms are governed by the laws of the Republic of South Africa. Personal information is handled under our <Link to="/privacy" className="underline">Privacy Policy</Link>.</p></S>
    {(st.office_bearers || st.legal_service_address) && <S t="13. Company details">{st.office_bearers && <p>Office bearers: {st.office_bearers}</p>}{st.legal_service_address && <p>Address for legal service: {st.legal_service_address}</p>}</S>}
  </PageBody>;
}
