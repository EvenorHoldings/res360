import { createFileRoute, Link } from '@tanstack/react-router';
import { PageBody } from '@/components/SiteFrame';
import { pageHead } from '@/lib/page-head';
import { COMPANY } from '@/data/company';

export const Route = createFileRoute('/disclaimer')({
  head: () => pageHead('Platform Disclaimer | Res360', 'What Res360 does and does not guarantee about student accommodation listings.', '/disclaimer'),
  component: () => <PageBody title="Platform Disclaimer">
    <p>Res360 is a digital student accommodation discovery and advertising platform operated by {COMPANY.legalName}.</p>
    <ul className="list-disc space-y-2 pl-5">
      <li>Accommodation information is supplied by landlords or accommodation providers, or drawn from published institution directories where shown.</li>
      <li>Students should independently verify rental prices, availability, property conditions and contract terms.</li>
      <li>Students should view the accommodation and verify the provider before making any payment.</li>
      <li>Res360 does not guarantee accommodation availability or the accuracy of every third-party listing.</li>
      <li>Res360 does not currently collect rent or deposits on behalf of landlords.</li>
      <li>Rental agreements are concluded directly between students and accommodation providers. Res360 is not a party to them.</li>
    </ul>
    <p>Verification labels on a listing describe only the specific check named and the date it was recorded. They are not a guarantee of safety or suitability.</p>
    <p>If something looks wrong, please report it through the <Link to="/safety" className="underline">Safety Centre</Link>.</p>
  </PageBody>,
});
