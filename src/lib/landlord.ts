import { z } from 'zod';

/** Fields the completeness meter looks at; works for a saved listing or the /list form. */
export type CompletenessInput = {
  photos: number; video_url?: string | null; monthly_rent?: number | null; price_on_request?: boolean | null;
  room_type?: string | null; available_from?: string | null; amenities?: string[] | null; beds?: number | null;
  institution?: string | null; description?: string | null;
};
export const MIN_PHOTOS = 5;

export function listingCompleteness(l: CompletenessInput, today = new Date().toISOString().slice(0, 10)) {
  const checks = [
    { key: 'photos', label: `At least ${MIN_PHOTOS} photos (${Math.min(l.photos, MIN_PHOTOS)}/${MIN_PHOTOS})`, done: l.photos >= MIN_PHOTOS },
    { key: 'price', label: 'Monthly rent', done: !!l.price_on_request || (l.monthly_rent ?? 0) > 0 },
    { key: 'room', label: 'Room type', done: !!l.room_type },
    { key: 'available', label: 'Available-from date (today or later)', done: !!l.available_from && l.available_from >= today },
    { key: 'amenities', label: 'Amenities', done: (l.amenities ?? []).length > 0 },
    { key: 'beds', label: 'Rooms available', done: (l.beds ?? 0) > 0 },
    { key: 'institution', label: 'Nearest institution', done: !!l.institution },
    { key: 'description', label: 'Description (20+ characters)', done: (l.description ?? '').trim().length >= 20 },
  ];
  const done = checks.filter((c) => c.done).length;
  return { checks, percent: Math.round((done / checks.length) * 100), complete: done === checks.length, hasVideo: !!l.video_url };
}

/** "Verified-ready" needs a complete listing that passed admin review. */
export const verifiedReady = (complete: boolean, approvalStatus: string | null | undefined) => complete && approvalStatus === 'approved';

/** Badge text from real median hours; nothing when the data is missing. */
export function responseBadge(hours: number | null | undefined): string | null {
  if (hours == null || !Number.isFinite(hours) || hours < 0) return null;
  if (hours <= 1) return 'Usually replies within an hour';
  if (hours <= 24) return `Usually replies within ${Math.ceil(hours)} hours`;
  return `Usually replies within ${Math.ceil(hours / 24)} days`;
}

export const PRESET_QUESTIONS = [
  { key: 'still_available', label: 'Is it still available?' },
  { key: 'deposit_refundable', label: 'Is the deposit refundable?' },
  { key: 'wifi_uncapped', label: 'Is the Wi-Fi uncapped?' },
] as const;

export const enquirySchema = z.object({
  kind: z.enum(['viewing', 'question']),
  message: z.string().trim().max(1000),
  preset_questions: z.array(z.enum(['still_available', 'deposit_refundable', 'wifi_uncapped'])),
  viewing_type: z.enum(['in_person', 'video']).nullable(),
  preferred_dates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(3),
}).superRefine((d, ctx) => {
  if (d.kind === 'question' && d.preset_questions.length === 0 && d.message.length < 10)
    ctx.addIssue({ code: 'custom', message: 'Pick a question or write at least 10 characters.' });
  if (d.kind === 'viewing' && !d.viewing_type) ctx.addIssue({ code: 'custom', message: 'Choose in-person or video call.' });
  if (d.kind === 'viewing' && d.preferred_dates.length === 0) ctx.addIssue({ code: 'custom', message: 'Choose at least one preferred date.' });
});
