CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id text PRIMARY KEY REFERENCES public."user"(id) ON DELETE CASCADE,
  topics text[] NOT NULL
);
