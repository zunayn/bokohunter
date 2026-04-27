-- ============================================================
-- Direct Messaging Tables
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
--
-- NOTE: This drops the old unused public.messages table and
--       replaces it with a conversation-based schema.
-- ============================================================

-- 0. Drop the old messages table (unused "Coming Soon" stub)
drop table if exists public.messages;


-- 1. conversations
--    One row per unique pair of users. participant_1 < participant_2
--    is enforced so there's only ever one row per pair.
create table public.conversations (
  id            uuid primary key default gen_random_uuid(),
  participant_1 uuid not null references public.profiles(id) on delete cascade,
  participant_2 uuid not null references public.profiles(id) on delete cascade,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint conversations_ordered_participants check (participant_1 < participant_2),
  constraint conversations_unique_pair unique (participant_1, participant_2)
);

create index idx_conversations_p1 on public.conversations(participant_1);
create index idx_conversations_p2 on public.conversations(participant_2);

alter table public.conversations enable row level security;

create policy "Users can view their own conversations"
  on public.conversations for select
  using (auth.uid() = participant_1 or auth.uid() = participant_2);

create policy "Users can insert conversations they belong to"
  on public.conversations for insert
  with check (auth.uid() = participant_1 or auth.uid() = participant_2);

create policy "Users can update their own conversations"
  on public.conversations for update
  using (auth.uid() = participant_1 or auth.uid() = participant_2);


-- 2. messages (new schema -- conversation-based)
create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null references public.profiles(id) on delete cascade,
  content         text,
  image_url       text,
  reply_to        uuid references public.messages(id) on delete set null,
  created_at      timestamptz not null default now(),

  constraint messages_has_content check (content is not null or image_url is not null)
);

create index idx_messages_conversation on public.messages(conversation_id, created_at);
create index idx_messages_reply on public.messages(reply_to);

alter table public.messages enable row level security;

create policy "Users can view messages in their conversations"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (auth.uid() = c.participant_1 or auth.uid() = c.participant_2)
    )
  );

create policy "Users can send messages in their conversations"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (auth.uid() = c.participant_1 or auth.uid() = c.participant_2)
    )
  );


-- 3. Enable Supabase Realtime on the messages table
alter publication supabase_realtime add table public.messages;


-- 4. Storage bucket for chat images
insert into storage.buckets (id, name, public)
values ('chat-images', 'chat-images', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload chat images"
  on storage.objects for insert
  with check (bucket_id = 'chat-images' and auth.role() = 'authenticated');

create policy "Anyone can view chat images"
  on storage.objects for select
  using (bucket_id = 'chat-images');
