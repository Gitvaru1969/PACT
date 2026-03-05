import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSession } from '../hooks/useSession';
import { supabase } from '../lib/supabase';
import { Colors } from '../lib/constants';

function RootLayoutNav() {
    const { session, loading: authLoading } = useSession();
    const segments = useSegments();
    const router = useRouter();
    const [profile, setProfile] = useState<{ display_name: string | null } | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);

    useEffect(() => {
        if (!session?.user?.id) {
            setProfile(null);
            setProfileLoading(false);
            return;
        }
        let cancelled = false;
        setProfileLoading(true);
        supabase
            .from('profiles')
            .select('display_name')
            .eq('id', session.user.id)
            .single()
            .then(({ data }) => {
                if (!cancelled) setProfile(data ?? null);
            })
            .catch(() => {
                if (!cancelled) setProfile(null);
            })
            .finally(() => {
                if (!cancelled) setProfileLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [session?.user?.id]);

    useEffect(() => {
        if (authLoading || (session && profileLoading)) return;

        const inAuthGroup = segments[0] === 'auth';
        const inOnboarding = segments[0] === 'onboarding';

        if (!session && !inAuthGroup) {
            router.replace('/auth/welcome');
            return;
        }

        if (session && inAuthGroup) {
            const needsOnboarding = profile === null || profile?.display_name == null || profile?.display_name?.trim() === '';
            if (needsOnboarding) {
                router.replace('/onboarding/profile');
            } else {
                router.replace('/(tabs)');
            }
            return;
        }

        if (session && !inOnboarding && segments[0] !== 'auth') {
            const needsOnboarding = profile === null || profile?.display_name == null || profile?.display_name?.trim() === '';
            if (needsOnboarding) {
                router.replace('/onboarding/profile');
            }
        }
    }, [session, authLoading, profile, profileLoading, segments]);

    const loading = authLoading || (!!session && profileLoading);

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return <Slot />;
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <StatusBar style="light" />
            <RootLayoutNav />
        </GestureHandlerRootView>
    );
}
