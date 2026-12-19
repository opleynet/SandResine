import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from './supabase'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [profile, setProfile] = useState(null)
  const [ready, setReady] = useState(false)
  const [recovery, setRecovery] = useState(false)

  const loadUser = useCallback(async (s) => {
    if (!s?.user) { setIsAdmin(false); setProfile(null); return }
    const [{ data: admin }, { data: prof }] = await Promise.all([
      supabase.rpc('sr_is_admin'),
      supabase.from('sr_profiles').select('*').eq('id', s.user.id).maybeSingle(),
    ])
    setIsAdmin(!!admin)
    if (prof) setProfile(prof)
    else {
      const meta = s.user.user_metadata || {}
      const { data } = await supabase.from('sr_profiles')
        .upsert({ id: s.user.id, full_name: meta.full_name || meta.name || '' })
        .select().maybeSingle()
      setProfile(data)
    }
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await loadUser(data.session)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') setTimeout(() => loadUser(s), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadUser])

  const value = {
    session, user: session?.user || null, isAdmin, profile, setProfile, ready, recovery, setRecovery,
    signOut: () => supabase.auth.signOut(),
  }
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
