import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// True when .env has real values — App shows a setup screen otherwise.
export const isSupabaseConfigured = Boolean(url && key && !url.includes('your-project-ref'))

// One shared client for the whole app. The publishable/anon key is safe in the
// browser because Row Level Security decides what each user may read or write.
export const supabase = createClient(isSupabaseConfigured ? url : 'http://localhost', isSupabaseConfigured ? key : 'missing')
