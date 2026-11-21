export const LISTING_STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'pending_review', label: 'Pending Review' },
  { value: 'information_required', label: 'Additional Information Required' },
  { value: 'approved', label: 'Approved for Publication' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'expired', label: 'Expired' },
] as const;
export function listingStatusLabel(value: string): string {
  return LISTING_STATUSES.find(s => s.value === value)?.label ?? value;
}
export const LISTING_CHECKS = [
  { value: 'identity', label: 'Identity Checked', field: 'identity_checked_at' },
  { value: 'authority', label: 'Authority to Advertise Reviewed', field: 'authority_reviewed_at' },
  { value: 'details', label: 'Listing Details Reviewed', field: 'details_reviewed_at' },
  { value: 'availability', label: 'Availability Confirmed', field: 'availability_confirmed_at' },
] as const;
type RecordedChecks = Record<typeof LISTING_CHECKS[number]['field'], string | null>;
export function completedListingChecks(listing: RecordedChecks) {
  return LISTING_CHECKS.flatMap(check => {
    const completedAt = listing[check.field];
    return completedAt && Number.isFinite(Date.parse(completedAt)) ? [{ ...check, completedAt }] : [];
  });
}