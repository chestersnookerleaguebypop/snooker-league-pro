import { createClient } from '@supabase/supabase-js'

const ADAPTER_MODE = import.meta.env.VITE_DATA_ADAPTER || 'local'
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const isCloudMode = () =>
  ADAPTER_MODE === 'supabase' && Boolean(SUPABASE_URL) && Boolean(SUPABASE_ANON_KEY)

export const supabase = isCloudMode()
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null
