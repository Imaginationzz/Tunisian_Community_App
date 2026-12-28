CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  endpoint text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  auth text NOT NULL,
  p256dh text NOT NULL,
  locale text NOT NULL
);
