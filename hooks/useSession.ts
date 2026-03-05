import { useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

export function useSession() {
    const [loading, setLoading] = useState(true);
    const { session, user, setSession } = useAuthStore();

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            // Only set loading to false once the initial auth state is resolved
            setLoading(false);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [setSession]);

    return { session, user, loading };
}
