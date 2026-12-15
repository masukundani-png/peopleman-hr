import { useAuth } from '../auth/AuthContext'

/** True only for the unauthenticated demo/preview session. A real signed-in user never sees demo data. */
export function useDemo() {
  const { previewMode, session } = useAuth()
  return previewMode && !session
}
