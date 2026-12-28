DO $phase$
BEGIN
  ALTER TABLE public."user" ADD COLUMN IF NOT EXISTS trusted boolean NOT NULL DEFAULT false;
  ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS photos text[] NOT NULL DEFAULT '{}';
  ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS recipient_id text REFERENCES public."user"(id) ON DELETE SET NULL;
  CREATE TABLE IF NOT EXISTS public.interests (
    listing_id text NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    member_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
    created_at timestamp NOT NULL DEFAULT now(),
    PRIMARY KEY(listing_id,member_id)
  );
  CREATE TABLE IF NOT EXISTS public.messages (
    id text PRIMARY KEY,
    listing_id text NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    member_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
    from_owner boolean NOT NULL,
    body text NOT NULL,
    created_at timestamp NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS messages_thread_idx ON public.messages(listing_id, member_id, created_at);
END;
$phase$;
