import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Spacing } from '../../lib/constants';

export default function PactsScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.emoji}>🤝</Text>
            <Text style={styles.title}>Pacts</Text>
            <Text style={styles.subtitle}>Your commitments & challenges</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
    },
    emoji: {
        fontSize: 48,
        marginBottom: Spacing.sm,
    },
    title: {
        fontSize: FontSize.xxl,
        fontWeight: '700',
        color: Colors.text,
    },
    subtitle: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
    },
});
