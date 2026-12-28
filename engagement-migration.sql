-- Run once on each branch before deploying. Existing events stay public.
DO $engagement$
BEGIN
  ALTER TABLE public.events ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'approved';
  ALTER TABLE public.events ALTER COLUMN status SET DEFAULT 'pending';
  ALTER TABLE public.events ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;
  CREATE TABLE IF NOT EXISTS public.announcements (
    id text PRIMARY KEY, en text NOT NULL, ar text NOT NULL,
    expires_at timestamp NOT NULL, active boolean NOT NULL DEFAULT true,
    created_at timestamp NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS public.notifications (
    id text PRIMARY KEY, user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
    en text NOT NULL, ar text NOT NULL, seen boolean NOT NULL DEFAULT false,
    announcement_id text REFERENCES public.announcements(id) ON DELETE CASCADE,
    created_at timestamp NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS notifications_user_idx ON public.notifications(user_id, created_at);
END;
$engagement$;
