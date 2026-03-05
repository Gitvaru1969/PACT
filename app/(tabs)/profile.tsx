import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Spacing } from '../../lib/constants';

export default function ProfileScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.emoji}>👤</Text>
            <Text style={styles.title}>Profile</Text>
            <Text style={styles.subtitle}>Your account & settings</Text>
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
