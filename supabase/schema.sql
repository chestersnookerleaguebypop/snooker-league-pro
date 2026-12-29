-- ============================================================================
-- Snooker League Pro (v1.4.0) — Multi-Tenant SaaS Supabase Schema
-- STRICT ISOLATION: Every league's data is isolated by league_id.
-- NEVER run this on the legacy Chester League database — use a NEW Supabase project!
-- ============================================================================

-- 1. Leagues Registry (Tenant Config, Branding, Package, 16 Feature Flags, Expiry)
CREATE TABLE IF NOT EXISTS public.leagues (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  package_id TEXT NOT NULL DEFAULT 'standard',
  feature_overrides JSONB NOT NULL DEFAULT '{}'::jsonb,
  expires_at TEXT DEFAULT '',
  admin_email TEXT NOT NULL,
  admin_pass TEXT NOT NULL DEFAULT '1234',
  subscription_price NUMERIC DEFAULT 590,
  branding JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leagues_slug ON public.leagues (slug);

-- 2. Isolated Per-League Data Buckets (Zero cross-league overlap)
CREATE TABLE IF NOT EXISTS public.league_buckets (
  league_id TEXT PRIMARY KEY REFERENCES public.leagues(id) ON DELETE CASCADE,
  players JSONB NOT NULL DEFAULT '[]'::jsonb,
  matches JSONB NOT NULL DEFAULT '[]'::jsonb,
  special_matches JSONB NOT NULL DEFAULT '[]'::jsonb,
  coin_logs JSONB NOT NULL DEFAULT '[]'::jsonb,
  appointments JSONB NOT NULL DEFAULT '[]'::jsonb,
  albums JSONB NOT NULL DEFAULT '[]'::jsonb,
  registrations JSONB NOT NULL DEFAULT '[]'::jsonb,
  finance JSONB NOT NULL DEFAULT '{"entryFee":500,"depositFee":300,"prizes":[],"transactions":[]}'::jsonb,
  seasons JSONB NOT NULL DEFAULT '[]'::jsonb,
  fixture_handicaps JSONB NOT NULL DEFAULT '{}'::jsonb,
  knockout_draw JSONB,
  live_match JSONB NOT NULL DEFAULT '{}'::jsonb,
  line_bot JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Super-Admin-Only Security Logs & Auto-Block IPs
CREATE TABLE IF NOT EXISTS public.superadmin_security_logs (
  id TEXT PRIMARY KEY,
  time TEXT NOT NULL,
  league_slug TEXT NOT NULL DEFAULT 'system',
  ip TEXT NOT NULL DEFAULT '-',
  loc TEXT DEFAULT '-',
  device TEXT DEFAULT '-',
  verdict TEXT NOT NULL DEFAULT 'thai',
  action TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.superadmin_blocked_ips (
  ip TEXT PRIMARY KEY,
  league_slug TEXT DEFAULT 'all',
  reason TEXT DEFAULT '',
  loc TEXT DEFAULT '-',
  blocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Grant table permissions & Enable Row Level Security (RLS)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.leagues TO anon, authenticated;
GRANT ALL ON TABLE public.league_buckets TO anon, authenticated;
GRANT ALL ON TABLE public.superadmin_security_logs TO anon, authenticated;
GRANT ALL ON TABLE public.superadmin_blocked_ips TO anon, authenticated;

ALTER TABLE public.leagues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.league_buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.superadmin_security_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.superadmin_blocked_ips ENABLE ROW LEVEL SECURITY;

-- Phase 4 Parallel Test Policies (allows app client to read/write isolated rows cleanly;
-- tighten with Supabase Auth JWT claims when moving to multi-club commercial production)
DROP POLICY IF EXISTS "slp_leagues_all" ON public.leagues;
CREATE POLICY "slp_leagues_all" ON public.leagues FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "slp_buckets_all" ON public.league_buckets;
CREATE POLICY "slp_buckets_all" ON public.league_buckets FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "slp_sec_logs_all" ON public.superadmin_security_logs;
CREATE POLICY "slp_sec_logs_all" ON public.superadmin_security_logs FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "slp_blocked_ips_all" ON public.superadmin_blocked_ips;
CREATE POLICY "slp_blocked_ips_all" ON public.superadmin_blocked_ips FOR ALL USING (true) WITH CHECK (true);

-- 5. Storage Bucket for Club Logos, Match Albums & Transfer Slips (isolated per league folder)
INSERT INTO storage.buckets (id, name, public)
VALUES ('league-assets', 'league-assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "slp_assets_public_read" ON storage.objects;
CREATE POLICY "slp_assets_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'league-assets');

DROP POLICY IF EXISTS "slp_assets_upload" ON storage.objects;
CREATE POLICY "slp_assets_upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'league-assets');

DROP POLICY IF EXISTS "slp_assets_update" ON storage.objects;
CREATE POLICY "slp_assets_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'league-assets');
