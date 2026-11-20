import { createFileRoute, Link } from '@tanstack/react-router';
import { PageBody } from '@/components/SiteFrame';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/how-it-works')({
  head: () => pageHead('How Res360 Works | Res360', 'How students find, compare and contact student accommodation providers on Res360.', '/how-it-works'),
  component: () => <PageBody title="How Res360 Works">
    <h2 className="text-xl font-bold">For students</h2>
    <ol className="list-decimal space-y-1 pl-5"><li>Search for accommodation by location, campus, price and preferences.</li><li>Compare available accommodation listings.</li><li>Review rental costs, amenities, location and provider information.</li><li>Contact accommodation providers directly.</li><li>Arrange viewings and confirm rental agreements directly with providers.</li></ol>
    <h2 className="text-xl font-bold">For landlords and providers</h2>
    <ol className="list-decimal space-y-1 pl-5"><li>Create an account and submit your accommodation.</li><li>Our team reviews each listing before it is published.</li><li>Students contact you directly about viewings and rental terms.</li></ol>
    <h2 className="text-xl font-bold">What Res360 does and does not do</h2>
    <p>Res360 helps students discover accommodation. It does not guarantee that a property is suitable, available or safe. Res360 does not collect rent or deposits, and rental agreements are made directly between students and providers. Always view a property and verify the provider before paying. Read our <Link to="/disclaimer" className="underline">Platform Disclaimer</Link> and <Link to="/safety" className="underline">Safety Centre</Link>.</p>
  </PageBody>,
});
