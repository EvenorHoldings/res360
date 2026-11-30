CREATE INDEX collection_items_listing_idx ON public.collection_items(listing_id);
CREATE INDEX share_links_collection_idx ON public.share_links(collection_id);
CREATE INDEX share_links_listing_idx ON public.share_links(listing_id);
CREATE INDEX share_links_owner_idx ON public.share_links(owner_id, created_at DESC);