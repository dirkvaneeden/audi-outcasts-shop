-- =====================================================================
-- Stage 13: Store notice (e.g. holiday closure pop-up)
-- One record. Shown to shoppers between show_from and show_until (SA dates).
-- Run in Supabase -> SQL Editor
-- =====================================================================

create table if not exists public.store_notice (
  id             boolean primary key default true check (id),   -- only one row allowed
  is_enabled     boolean not null default false,
  title          text not null default 'Holiday closure' check (char_length(title) between 2 and 80),
  message        text not null default '' check (char_length(message) <= 1500),
  show_from      date not null,        -- first day the pop-up is shown
  show_until     date not null,        -- last day the pop-up is shown
  resume_on      date not null,        -- orders are processed from this date
  version        int not null default 1,   -- raised to show the pop-up again to everyone
  updated_by     uuid references public.members (id) on delete set null,
  updated_at     timestamptz not null default now(),
  constraint store_notice_dates check (show_until >= show_from)
);

drop trigger if exists store_notice_touch on public.store_notice;
create trigger store_notice_touch before update on public.store_notice
  for each row execute function public.touch_updated_at();

alter table public.store_notice enable row level security;   -- server-only access
