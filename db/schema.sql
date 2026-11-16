-- Mila Knight · work portfolio schema (PostgreSQL 14+)
-- Idempotent: safe to run on every deploy via `npm run db:migrate`.

create table if not exists work_projects (
  id            serial primary key,
  slug          text not null unique,
  name          text not null,
  name_ar       text,
  category      text not null,               -- top-level group: Branding, F&B, FMCG, Medical, Tech
  sector        text,                        -- optional link to SECTORS ids in lib/data.js
  summary       text,
  cover_media_id integer,                    -- null = first ready image
  sort_order    integer not null default 0,
  published     boolean not null default true,
  source_dir    text unique,                 -- "Medical/Dr Saigh" for folder imports, null for dashboard-created
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists work_media (
  id            serial primary key,
  project_id    integer not null references work_projects(id) on delete cascade,
  kind          text not null check (kind in ('image', 'video', 'document')),
  collection    text not null default '',    -- normalised sub-folder: "videos", "carousel/1", "designs"
  title         text,
  alt           text,
  sort_order    integer not null default 0,
  published     boolean not null default true,

  -- processing pipeline
  status        text not null default 'pending'
                check (status in ('pending', 'processing', 'ready', 'failed')),
  attempts      integer not null default 0,
  error         text,
  locked_at     timestamptz,

  -- original file. "local:<path relative to MEDIA_SOURCE_DIR>" or "storage:<object key>"
  source_key    text not null,
  source_hash   text not null,               -- sha256 of the original, used for dedupe + CDN keys
  source_bytes  bigint,

  -- processed output. Keys only; URLs are built from CDN_BASE_URL at read time.
  width         integer,
  height        integer,
  duration      real,                        -- seconds, videos only
  blur          text,                        -- tiny data: URI placeholder
  variants      jsonb not null default '[]', -- [{role, key, format, width, height, bytes}]
  output_bytes  bigint,

  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (project_id, source_key)
);

create index if not exists work_media_project_idx on work_media (project_id, collection, sort_order);
create index if not exists work_media_queue_idx   on work_media (status, id) where status in ('pending', 'processing');
create index if not exists work_media_hash_idx    on work_media (project_id, source_hash);

do $$ begin
  alter table work_projects
    add constraint work_projects_cover_fk
    foreign key (cover_media_id) references work_media(id) on delete set null;
exception when duplicate_object then null; end $$;
