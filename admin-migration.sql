-- Apply once per branch before deploying the management panel.
DO $migration$
BEGIN
  ALTER TABLE public."user" ADD COLUMN IF NOT EXISTS suspended boolean NOT NULL DEFAULT false;
  ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS hidden boolean NOT NULL DEFAULT false;
  ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;
  CREATE TABLE IF NOT EXISTS public.moderation_log (
    id text PRIMARY KEY,
    actor_id text NOT NULL,
    target_id text NOT NULL,
    action text NOT NULL,
    created_at timestamp NOT NULL DEFAULT now()
  );
END;
$migration$;
