-- Apply after admin-migration.sql on each existing branch.
DO $community$
BEGIN
  ALTER TABLE public."user" ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '';
  ALTER TABLE public."user" ADD COLUMN IF NOT EXISTS avatar text;
  CREATE TABLE IF NOT EXISTS public.favorites (
    user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
    listing_id text NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    created_at timestamp NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, listing_id)
  );
  CREATE TABLE IF NOT EXISTS public.listing_reports (
    id text PRIMARY KEY,
    reporter_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
    listing_id text NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    reason text NOT NULL,
    details text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'open',
    created_at timestamp NOT NULL DEFAULT now(),
    UNIQUE (reporter_id, listing_id)
  );
  CREATE INDEX IF NOT EXISTS listing_reports_status_idx ON public.listing_reports(status, created_at);
END;
$community$;
