import { createContext, useContext, useEffect, useState } from 'react'
import { User, AuthError, Session } from '@supabase/supabase-js'
import { supabase } from '@/integrations/supabase/client'
import { Database } from '@/integrations/supabase/types'
import { toast } from 'sonner'

// Profile type from database
type Profile = Database['public']['Tables']['profiles']['Row']

interface AuthContextType {
  user: User | null
  profile: Profile | null
  loading: boolean
  signUp: (email: string, password: string, userData: { full_name: string; role?: string; specialization?: string; license_number?: string }) => Promise<{ error: AuthError | null }>
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signUp: async () => ({ error: null }),
  signIn: async () => ({ error: null }),
  signOut: async () => {},
  updateProfile: async () => {},
})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        if (session?.user) {
          setTimeout(() => {
            fetchProfile(session.user.id)
          }, 0)
        } else {
          setProfile(null)
          setLoading(false)
        }
      }
    )

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        console.error('Error fetching profile:', error)
        toast.error('Error loading profile')
      } else {
        // If no profile exists, that's okay - user might need to complete setup
        setProfile(data)
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Unexpected error loading profile')
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (
    email: string, 
    password: string, 
    userData: { full_name: string; role?: string; specialization?: string; license_number?: string }
  ) => {
    const redirectUrl = `${window.location.origin}/`
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
        emailRedirectTo: redirectUrl
      }
    })

    if (error) {
      toast.error(error.message)
    } else if (data.user) {
      toast.success('Account created successfully! Please check your email to verify your account.')
    }

    return { error }
  }

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Signed in successfully!')
    }

    return { error }
  }

  const signOut = async () => {
    try {
      // Only attempt to sign out if we have a session
      if (!session) {
        // Clear local state even if no session
        setUser(null)
        setSession(null)
        setProfile(null)
        toast.success('Signed out successfully!')
        return
      }
      
      const { error } = await supabase.auth.signOut()
      if (error) {
        // Ignore session_not_found errors as the user is already logged out
        if (error.message.includes('session_not_found') || error.message.includes('Session not found')) {
          setUser(null)
          setSession(null)
          setProfile(null)
          toast.success('Signed out successfully!')
        } else {
          toast.error(error.message)
        }
      } else {
        toast.success('Signed out successfully!')
      }
    } catch (error) {
      console.error('Sign out error:', error)
      // Clear state anyway
      setUser(null)
      setSession(null)
      setProfile(null)
      toast.success('Signed out successfully!')
    }
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (error) {
      toast.error('Error updating profile')
      console.error('Error updating profile:', error)
    } else {
      toast.success('Profile updated successfully!')
      await fetchProfile(user.id)
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      signUp,
      signIn,
      signOut,
      updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}