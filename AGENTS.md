<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Use TanStack file routes and shared SiteFrame for public pages rather than React Router; this preserves the project's SSR router and consistent site navigation.
- Keep rotating location photography in ResidenceHero on the homepage and use light semantic surfaces in SiteFrame elsewhere; this preserves the slideshow while keeping forms and results legible.
- Public listings are read through RLS and submissions are owner-scoped pending rows; this keeps unapproved accommodation off public search.
- AI listing recommendations require authenticated server middleware and an atomic database quota before calling the model, read only approved listings and validate returned ids; this prevents unauthenticated spending and invented listings.
- Search map uses Leaflet + OpenStreetMap, lazy-loaded client-only, falling back to province centres when a listing lacks coordinates; Leaflet cannot run during server rendering.
- Assurance workspaces live under the authenticated layout and use the existing browser client with RLS and narrowly scoped database workflow functions; this keeps owners isolated and staff mutations MFA-checked.
- Audit capture is online-only and evidence is quarantined until a trusted scan marks it clean; this prevents unsafe offline overwrites and unscanned document access.
- Disable new evidence uploads in the shared evidence-upload guard and restrictive storage/metadata INSERT policies until a trusted scanner is deployed and tested; this prevents bypassing the disabled upload interface.
- Apply baseline browser security headers in the SSR response wrapper and Vercel header configuration; this covers server responses and the existing external host without blocking preview embedding.
- Public reviews require approved residences while authors retain their own read path; this prevents exposing reviews of unpublished accommodation.
- Safety reports use authenticated server functions and versioned AES-GCM ciphertext bound to reporter identity; only assigned MFA safety managers can decrypt, with metadata-only triage and reporter status projections.
- Public assurance details use a narrow approved-listing RPC projection; never infer verification from landlord IDs or unconfirmed accreditation flags.
- Institution choices come from src/data/institution-catalog.ts (Province → City → Institution, typed, with aliases) mirrored in the institution_locations table; search goes through the search_location_listings function so alias and city matching stay server-side.
- Listing status changes by non-admins go only through security-definer workflow functions that set the transaction-local `res360.trusted_status` flag; this keeps the owner guard trigger strict while allowing reconfirmation and expiry.
- Public listing visibility (approved, reconfirmed within 30 days, demo only when site_settings allows) lives in the listings SELECT policy; this applies to search, map and AI matching from one place.
- Directory imports use an allowlisted CSV preparation helper and an admin-only strict-match RPC, with confidence enforced in public RLS; this prevents contact leakage and bypassing review through alternate search paths.
- Institution pet claims use the shared listing-facts predicate and admin-protected policy evidence; this keeps cards, search and AI from interpreting a host checkbox as institution permission.
- The assistant runs in TanStack server routes under /api/public/assistant* but verifies the caller's sign-in token itself, binds chats to that user, and keeps origin checks, rate limits and redacted storage; this stops anonymous AI spending.
- Role helper functions only inspect the caller, full site settings are admin-only, and utility verification requires MFA staff at both policy and trigger boundaries; this prevents role probing, settings exposure and owner verification bypasses.
- New features ship behind rows in public.feature_flags (public read, admin write, default off); this lets staff switch features off without a redeploy.
- Footer staff/host links use the my_staff_flags() caller-only RPC for visibility only; protected routes and RLS still enforce access.
- Signup role/consent choices travel in auth metadata and are applied by handle_new_user (role limited to student or landlord); this works with email confirmation where no session exists at signup.
- The pending-listing form lives in ListingSubmitForm and is shared by the home page and /list; this keeps one validated submission path.

- Keep eight-state listing review in the additive approval_status field synchronized with legacy publication status via protected workflow functions; this preserves deployed search/import compatibility while preventing owner publication bypasses.
- Record granular listing-check timestamps only through MFA administrator review or owner availability confirmation, invalidate detail/availability checks on material edits, and store private reasons in audit_log; this keeps public labels factual without exposing documents.
- Step 3 helpers (amenity matching, wa.me links, no-result payloads) live in src/lib/step3.ts; WhatsApp contact shows only a host-opted-in listings.whatsapp_public number, and search_misses stores allowlisted filters via record_search_miss (never typed text); this keeps contact opt-in and the report anonymous.
- Search hard filters, sorting and card badges live in src/lib/search-rules.ts; a listing with no data for an active filter is excluded, and "any" slider positions are not filters; this keeps results honest and testable.
- Student budgets live in public.budget_profiles (own-row RLS); price-reduced badges come from a listings trigger that records previous_monthly_rent; this keeps badges based on real changes.
- Guest saves and the compare tray (max 3) live in localStorage via src/lib/saved-store.ts and merge into saved_listings on sign-in; share links are owner-created tokens read through the shared_list RPC, with listing rows still read via public RLS so unapproved residences never leak.
- Listing completeness and Verified-ready rules live in src/lib/landlord.ts (tested); hosts reply only via respond_enquiry and response-time badges come from listing_response_hours, which returns null under 3 answered enquiries, so badges never show without real data.
