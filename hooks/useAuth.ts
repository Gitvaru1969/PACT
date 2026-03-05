import { useSession } from './useSession';

/**
 * Convenience hook that returns the current Supabase session.
 * Returns { session, loading }.
 */
export function useAuth() {
    return useSession();
}
