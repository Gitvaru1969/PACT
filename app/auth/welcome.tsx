import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius } from '../../lib/constants';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            {/* Spacer for top padding */}
            <View style={{ flex: 1 }} />

            <View style={styles.logoContainer}>
                <View style={styles.iconWrapper}>
                    <Svg width={48} height={48} viewBox="0 0 24 24" fill="none">
                        <Path
                            d="M12 2L2 7L12 12L22 7L12 2Z"
                            stroke={Colors.primaryLight}
                            strokeWidth={2}
                            strokeLinejoin="round"
                        />
                        <Path
                            d="M2 17L12 22L22 17"
                            stroke={Colors.primary}
                            strokeWidth={2}
                            strokeLinejoin="round"
                        />
                        <Path
                            d="M2 12L12 17L22 12"
                            stroke={Colors.primary}
                            strokeWidth={2}
                            strokeLinejoin="round"
                        />
                    </Svg>
                </View>
                <Text style={styles.title}>Pact</Text>
                <Text style={styles.tagline}>Habits are easier together</Text>
            </View>

            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => router.push('/auth/signup')}
                    activeOpacity={0.8}
                >
                    <Text style={styles.primaryButtonText}>Create Account</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => router.push('/auth/login')}
                    activeOpacity={0.8}
                >
                    <Text style={styles.secondaryButtonText}>Log In</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: Spacing.xl,
    },
    logoContainer: {
        flex: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconWrapper: {
        width: 80,
        height: 80,
        backgroundColor: Colors.cardAlt,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
        borderWidth: 1,
        borderColor: '#2A2A4A',
    },
    title: {
        fontSize: FontSize.xxxl,
        fontWeight: '800',
        color: Colors.text,
        marginBottom: Spacing.sm,
        letterSpacing: 1,
    },
    tagline: {
        fontSize: FontSize.lg,
        color: Colors.textMuted,
        textAlign: 'center',
    },
    buttonContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        gap: Spacing.md,
        paddingBottom: Spacing.xxl,
    },
    primaryButton: {
        backgroundColor: Colors.primary,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
    },
    primaryButtonText: {
        color: Colors.text,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2A2A4A',
    },
    secondaryButtonText: {
        color: Colors.text,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
});
