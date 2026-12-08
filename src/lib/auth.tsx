import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { onIdTokenChanged } from 'firebase/auth'
import { firebaseReady, getAuthInstance } from './firebase'

export interface AuthUser {
  uid: string
  isAnonymous: boolean
  name: string | null
  email: string | null
}

interface AuthState {
  /** Falso até o Firebase dizer se há alguém logado. */
  ready: boolean
  user: AuthUser | null
}

const AuthContext = createContext<AuthState>({ ready: false, user: null })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ ready: !firebaseReady, user: null })

  useEffect(() => {
    if (!firebaseReady) return
    // onIdTokenChanged também dispara quando a conta anônima é ligada ao Google.
    return onIdTokenChanged(getAuthInstance(), (u) => {
      setState({
        ready: true,
        user: u ? { uid: u.uid, isAnonymous: u.isAnonymous, name: u.displayName, email: u.email } : null,
      })
    })
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
