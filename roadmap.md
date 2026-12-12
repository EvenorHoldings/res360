- [x] Preserve the existing listings and add secure member, search and enquiry data structures.
- [x] Improve shared navigation, design tokens and slideshow.
- [ ] Complete search, listing, saved, contact, and landlord pages; verify preview.
- [ ] Badge removal blocked by account plan/editor permissions.
- [x] Phase 2: save-and-resume landlord readiness, private evidence metadata and review gate.
- [x] Phase 2: staff queue, assigned online inspections, reviewer decisions and corrective-action history.
- [ ] Authenticated end-to-end verification waits for the requesting user to sign in; session mint found no matching account.
- [ ] Inspection scheduling waits for an authorised reviewer to publish a locally validated checklist; none is published.
- [ ] Evidence review and new document uploads wait for a contracted virus-scanning service; existing files remain quarantined.
- [x] Phase 3: dated assurance detail and factual card labels without accreditation claims.
- [x] Phase 3: encrypted private concern submission, consent, emergency guidance and own case status.
- [x] Phase 3: scoped safety-staff case handling (signed-in staff test waits on a staff account).
- [x] Hierarchical province/city/institution search and host choices.
- [x] Refresh Res360's interface to align with Evenor and Moodies; checked public search, mobile navigation, map and rent calculator; page addresses use res360.org and Vercel hosting is unchanged.
- [ ] Submit a safety report on res360.org and verify the permitted landlord follow-up; blocked by no signed-in account, no approved test residence and no staff-issued redacted response workflow.
- [x] Block document uploads pending virus checking in storage and evidence metadata policies, with a tested interface guard.
- [ ] Verify disabled upload controls in the live landlord workspace; waits for Vercel deployment and a signed-in landlord account.
- [x] Initial security audit: patched review exposure, dependency advisories and browser headers; 17 tests passed and initial report generated.
- [x] Current security audit: restricted role probing, owner verified utility claims and staff settings; AI matching requires sign-in and an atomic 10/hour quota. 23 tests pass; quick rescan has only eight intentional public-catalogue information notices. Database changes applied; Lovable publication requested (completion not yet confirmed).
- [ ] Authenticated utility verification and 10/hour quota boundary tests require a real signed-in owner/staff account; backend currently has no auth users.
- [ ] Fresh deep security audit is running; follow up on its completion notification.
- [ ] Deploy application patches to res360.org; requires access to the existing Vercel deployment.

## Guardrails brief
- [ ] Import both supplied CSVs (121 rows) using the staged admin importer; blocked because no auth users or administrator accounts exist. Thirteen University of Johannesburg rows use an unmatched Johannesburg campus and must be rejected, not remapped.
- [x] Add strict-match admin importer, confidence visibility gates, university-leased categorisation, institution-checked pet labels and two unpublished [CONFIRM] payment-safety answers; 10 tests passed and public Help privacy checked.
- [x] Stage 1: provinces, cities, aliases, campuses, distance-to-campus, data health panel
- [x] Stage 1 follow-up: campus picker, auto-fill, campus map positions
- [ ] TVET campus lists (needs DHET/college source); staff review of 17 flagged campus positions (2 still have no position)
- [x] Stage 2: residence data rules, importer, demo listings, 30-day expiry
- [ ] Reminder emails for stale listings (alerts saved in-app; email sending not set up)
- [x] Stage 3: help centre (10 draft answers await owner confirmation)
- [x] Stage 4: AI assistant, issue summaries, Visitor issues panel, retention, privacy deletion path
- [ ] Safety email alerts to staff (email sending not set up; staff_alert_email empty)
- [ ] Brief sections 5-7 (features, operations, acceptance report)

## Compatibility-safe upgrade brief (13 Nov 2026)
- [x] Step 0: feature switches (all off), new account consent fields, Information Officer settings, search indexes
- [x] Step 1: footer role links, final privacy wording, forgot/reset password, signup role + consents, /list form, share image + canonical + Organization data, chip icons, province order, CPUT merge, campus towns, assistant on all pages
- [ ] Information Officer name/email: waits on owner to supply
- [ ] Auth redirect list for res360.org / www: owner must add in auth settings; www→apex redirect added for Vercel
- [ ] Step 2 (Microsoft sign-in, email domain features), steps 4–6
- [x] Step 3: More filters (amenities), WhatsApp contact/Share, no-result searches report — all behind off switches
- [ ] Step 3 remaining: saved-search email alerts (needs email domain), verified-tenant-only reviews, move-in/out checklist PDF

## Compliance brief (Nov 2026)
- [x] P1 company disclosure, contacts, footer
- [x] P2 How it works, Disclaimer, Terms (draft for legal review), Privacy, Safety Centre
- [x] P3 listing declaration/consent + deposit, room type, rooms, availability, amenities
- [x] P4 Report Listing on every listing
- [ ] P3 eight-status approval workflow + admin action log (approved; implementing)
- [ ] P4 four granular verification labels (approved; implementing recorded checks)
- [ ] Landlord name/phone on submission; email routing to hello@res360.org (needs email domain)

## Fix list (23 Nov 2026)
- [x] Settings for legal details, pricing note, NSFAS source; Last updated on Terms/Privacy; list form required fields + fees; photo before approval; NSFAS label rule; host-only readiness link
- [ ] Fill office bearers, legal address, complaints email, Information Officer, NSFAS source link (owner to supply)
- [ ] Vercel redeploy for www.res360.org

## Student-oriented UX brief (30 Nov 2026)
- [x] Hero: campus photography (WebP, mobile-sized), dark scrim, new headline/subline/tagline
- [x] Search: single campus typeahead + popular chips; budget slider, NSFAS, room type; no required asterisks
- [x] Cards: NSFAS label, walking time / shuttle label, amenity badges, Verified by Res360 badge
- [x] Nav: Find a room, Rent calculator, Saved, Help + List your space, Login, Sign up; Pitch/Pricing in footer
- [x] Copy: "Every listing checked before it goes live", "List your room in 3 minutes", "Plan your budget"
- [x] Calculator: #rent-calculator anchor, "Will it fit my budget?", editable NSFAS allowance preset
- [x] Trust: Verified badge tooltip, student-reviews module (hidden at zero reviews), campuses-covered strip
- [x] Mobile: sticky bottom bar with Save (+ WhatsApp when a host opts in); smaller hero images
- [ ] NSFAS accommodation allowance amount: owner to confirm the figure before it is shown as a preset
- [ ] Verified-badge tooltip wording and campuses strip ordering: owner to review
- [ ] Vercel redeploy so the new homepage, nav and cards reach www.res360.org

## Zillow-style brief (30 Nov 2026)
- [x] Parts 1–3 and 7: split map/list, price pins, campus marker, radius, search this area, five sorts, sticky filter bar + mobile sheet, strict filters, photo/new/price-reduced/available badges, saved budget + within-budget toggle
- [ ] Hosts can't yet enter lease length (10/12 months), so that filter returns nothing until the listing form collects it (part 10)
- [x] Parts 4, 8, 9, 10: saves/lists/share links, compare, enquiries, landlord completeness
- [ ] Parts 5–6: saved searches + email alerts (needs email sending set up), natural-language chips; enquiry email to hosts (needs email)

## Residence photo phase
- [x] Private photo storage, owner-only upload/remove, pixel re-encoding, submission follow-up and shared gallery/card/staff display.
- [x] Signed-in temporary test: pending submission, WebP upload/resizing, owner gallery, removal, and guest invisibility; 18 related tests pass and build is OK. Test residences/photos removed; temporary account expires at turn end.
- [x] Keep residence_photo_uploads off after verification, per rollout rules; switch state confirmed.
- [ ] Successful student viewing request and host inbox: waits for a real residence approved by an authorised MFA administrator and separate host/student accounts. Pending-listing request rejection verified; no approval bypass used.
- [ ] Vercel redeploy for live photo controls.
