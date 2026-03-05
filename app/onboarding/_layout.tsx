import { Stack } from 'expo-router';
import { Colors } from '../../lib/constants';

export default function OnboardingLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: Colors.background },
                headerTintColor: Colors.text,
                headerShadowVisible: false,
                contentStyle: { backgroundColor: Colors.background },
            }}
        >
            <Stack.Screen
                name="profile"
                options={{
                    title: 'Set up your profile',
                    headerBackVisible: false,
                }}
            />
        </Stack>
    );
}
