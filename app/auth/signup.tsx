import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius } from '../../lib/constants';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';

export default function SignupScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSignup = async () => {
        if (!email || !password || !name) {
            Alert.alert('Required', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name,
                },
            },
        });

        setLoading(false);

        if (error) {
            Alert.alert('Sign up failed', error.message);
        } else {
            setIsSuccess(true);
        }
    };

    if (isSuccess) {
        return (
            <View style={styles.successContainer}>
                <Text style={styles.successEmoji}>✉️</Text>
                <Text style={styles.title}>Check your email</Text>
                <Text style={styles.subtitle}>
                    We've sent a confirmation link to {email}. Please verify your account
                    to continue.
                </Text>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => router.replace('/auth/login')}
                >
                    <Text style={styles.primaryButtonText}>Go to Login</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.container}>
                <Text style={styles.subtitle}>
                    Create an account to start building habits with friends.
                </Text>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Your name"
                            placeholderTextColor={Colors.textSubtle}
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                            editable={!loading}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="you@example.com"
                            placeholderTextColor={Colors.textSubtle}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            editable={!loading}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="••••••••"
                            placeholderTextColor={Colors.textSubtle}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            editable={!loading}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.primaryButton, loading && styles.buttonDisabled]}
                        onPress={handleSignup}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={Colors.text} />
                        ) : (
                            <Text style={styles.primaryButtonText}>Create Account</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: Spacing.xl,
    },
    successContainer: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: Spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    successEmoji: {
        fontSize: 64,
        marginBottom: Spacing.lg,
    },
    title: {
        fontSize: FontSize.xl,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
        marginBottom: Spacing.xl,
        lineHeight: 22,
        textAlign: 'center',
    },
    form: {
        gap: Spacing.lg,
    },
    inputContainer: {
        gap: Spacing.sm,
    },
    label: {
        color: Colors.text,
        fontSize: FontSize.sm,
        fontWeight: '500',
    },
    input: {
        backgroundColor: Colors.cardAlt,
        borderWidth: 1,
        borderColor: '#2A2A4A',
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        color: Colors.text,
        fontSize: FontSize.md,
    },
    primaryButton: {
        backgroundColor: Colors.primary,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        marginTop: Spacing.sm,
        width: '100%',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    primaryButtonText: {
        color: Colors.text,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
});
