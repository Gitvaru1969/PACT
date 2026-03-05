import { Stack } from 'expo-router';
import { Colors } from '../../lib/constants';

export default function AuthLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: Colors.background,
                },
                headerTintColor: Colors.text,
                headerShadowVisible: false,
                contentStyle: {
                    backgroundColor: Colors.background,
                },
            }}
        >
            <Stack.Screen
                name="welcome"
                options={{
                    headerShown: false,
                }}
            />
            <Stack.Screen
                name="signup"
                options={{
                    title: 'Create Account',
                    headerBackTitle: 'Back',
                }}
            />
            <Stack.Screen
                name="login"
                options={{
                    title: 'Log In',
                    headerBackTitle: 'Back',
                }}
            />
        </Stack>
    );
}
