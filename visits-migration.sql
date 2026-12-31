DO $migration$
BEGIN
  CREATE TABLE IF NOT EXISTS public.app_visits (
    id text PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS app_visits_created_idx
    ON public.app_visits(created_at);
END;
$migration$;
