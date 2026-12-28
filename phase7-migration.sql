DO $phase7$
BEGIN
  CREATE TABLE IF NOT EXISTS public.community_posts (
    id text PRIMARY KEY,
    author_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
    board text NOT NULL,
    category text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    location text NOT NULL DEFAULT '',
    details jsonb NOT NULL DEFAULT '{}',
    photos text[] NOT NULL DEFAULT '{}',
    status text NOT NULL DEFAULT 'pending',
    expires_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS community_board_idx ON public.community_posts(board,status,created_at);
  CREATE INDEX IF NOT EXISTS community_author_idx ON public.community_posts(author_id);
  CREATE TABLE IF NOT EXISTS public.community_replies (
    id text PRIMARY KEY,
    post_id text NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    author_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
    participant_id text REFERENCES public."user"(id) ON DELETE CASCADE,
    body text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS community_thread_idx ON public.community_replies(post_id,participant_id,created_at);
  CREATE INDEX IF NOT EXISTS community_participant_idx ON public.community_replies(participant_id);
END;
$phase7$;
