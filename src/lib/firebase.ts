import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider,
  connectAuthEmulator,
  getAuth,
  linkWithPopup,
  signInAnonymously,
  signInWithCredential,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
  type User,
} from 'firebase/auth'
import { connectDataConnectEmulator, getDataConnect, type DataConnect } from 'firebase/data-connect'
import { connectorConfig } from '../dataconnect-generated'

const env = import.meta.env

/** `yarn dev:local` liga os emuladores; nada é gravado no projeto real. */
export const usingEmulators = env.VITE_USE_EMULATORS === 'true'

const projectId = env.VITE_FIREBASE_PROJECT_ID || 'minha-lista-9115f'

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY || (usingEmulators ? 'chave-do-emulador' : ''),
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
  projectId,
  appId: env.VITE_FIREBASE_APP_ID || undefined,
}

/** Falso enquanto o .env.local não tiver a chave do app web. */
export const firebaseReady = Boolean(config.apiKey)

export const SETUP_MESSAGE =
  'O Firebase ainda não está configurado: copie .env.example para .env.local e preencha a chave do app web.'

let auth: Auth | undefined
let dataConnect: DataConnect | undefined

if (firebaseReady) {
  const app = initializeApp(config)
  auth = getAuth(app)
  dataConnect = getDataConnect(app, connectorConfig)
  if (usingEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectDataConnectEmulator(dataConnect, '127.0.0.1', 9399)
  }
}

export function getAuthInstance(): Auth {
  if (!auth) throw new Error(SETUP_MESSAGE)
  return auth
}

export function getDb(): DataConnect {
  if (!dataConnect) throw new Error(SETUP_MESSAGE)
  return dataConnect
}

/**
 * Garante um usuário para gravar dados. Quem ainda não entrou recebe uma conta
 * anônima, presa a este navegador, que depois pode ser ligada ao Google.
 */
export async function ensureUser(): Promise<User> {
  const a = getAuthInstance()
  await a.authStateReady()
  if (a.currentUser) return a.currentUser
  return (await signInAnonymously(a)).user
}

/** Entra com Google. Se já havia uma conta anônima, as listas dela vão junto. */
export async function signInWithGoogle(): Promise<void> {
  const a = getAuthInstance()
  await a.authStateReady()
  const provider = new GoogleAuthProvider()
  const current = a.currentUser

  if (current?.isAnonymous) {
    try {
      await linkWithPopup(current, provider)
      return
    } catch (err) {
      // Essa conta Google já existe: entra nela (as listas anônimas ficam na conta antiga).
      if ((err as { code?: string }).code === 'auth/credential-already-in-use') {
        const credential = GoogleAuthProvider.credentialFromError(err as never)
        if (credential) {
          await signInWithCredential(a, credential)
          return
        }
      }
      throw err
    }
  }
  await signInWithPopup(a, provider)
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(getAuthInstance())
}
