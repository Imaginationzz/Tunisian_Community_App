-- Apply after phase7-migration.sql. Safe to run again.
BEGIN;
CREATE TABLE IF NOT EXISTS public.service_reviews (
  id text PRIMARY KEY,
  post_id text NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  reviewer_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 1200),
  response text,
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(post_id, reviewer_id)
);
CREATE INDEX IF NOT EXISTS service_reviews_feed ON public.service_reviews(post_id,hidden,created_at);
CREATE TABLE IF NOT EXISTS public.service_review_reports (
  review_id text NOT NULL REFERENCES public.service_reviews(id) ON DELETE CASCADE,
  reporter_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  reason text NOT NULL,
  resolved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(review_id,reporter_id)
);
CREATE INDEX IF NOT EXISTS service_reports_queue ON public.service_review_reports(resolved,created_at);
CREATE TABLE IF NOT EXISTS public.verified_providers (
  provider_id text PRIMARY KEY REFERENCES public."user"(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
