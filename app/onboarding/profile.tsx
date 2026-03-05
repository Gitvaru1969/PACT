import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    Image,
    Alert,
    Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { Colors, Spacing, FontSize, BorderRadius } from '../../lib/constants';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';

const DISPLAY_NAME_REGEX = /^[a-zA-Z0-9\s]{2,30}$/;

export default function OnboardingProfileScreen() {
    const router = useRouter();
    const { user } = useAuthStore();
    const userId = user?.id;

    const [displayName, setDisplayName] = useState('');
    const [avatarUri, setAvatarUri] = useState<string | null>(null);
    const [avatarUploadProgress, setAvatarUploadProgress] = useState(false);
    const [pushToken, setPushToken] = useState<string | null>(null);
    const [notificationsDenied, setNotificationsDenied] = useState(false);
    const [completing, setCompleting] = useState(false);
    const [displayNameError, setDisplayNameError] = useState('');

    const pickAvatar = async () => {
        if (!userId) return;
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Allow photo library access to set an avatar.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });
        if (result.canceled || !result.assets?.[0]?.uri) return;

        const uri = result.assets[0].uri;
        setAvatarUri(uri);
        setAvatarUploadProgress(true);

        try {
            const response = await fetch(uri);
            const blob = await response.blob();
            const path = `${userId}/avatar.jpg`;
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(path, blob, { contentType: 'image/jpeg', upsert: true });

            if (uploadError) {
                setAvatarUri(null);
                Alert.alert('Upload failed', uploadError.message);
            }
        } catch (e) {
            setAvatarUri(null);
            Alert.alert('Upload failed', e instanceof Error ? e.message : 'Could not upload image');
        } finally {
            setAvatarUploadProgress(false);
        }
    };

    const requestNotifications = async () => {
        try {
            const { status: existing } = await Notifications.getPermissionsAsync();
            let final = existing;
            if (existing !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                final = status;
            }
            if (final === 'granted') {
                const tokenData = await Notifications.getExpoPushTokenAsync({
                    projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? undefined,
                });
                setPushToken(tokenData.data);
                setNotificationsDenied(false);
            } else {
                setNotificationsDenied(true);
            }
        } catch {
            setNotificationsDenied(true);
        }
    };

    const validateDisplayName = (): boolean => {
        const trimmed = displayName.trim();
        if (!trimmed) {
            setDisplayNameError('Display name is required');
            return false;
        }
        if (trimmed.length < 2 || trimmed.length > 30) {
            setDisplayNameError('Use 2–30 characters');
            return false;
        }
        if (!DISPLAY_NAME_REGEX.test(trimmed)) {
            setDisplayNameError('Only letters, numbers, and spaces');
            return false;
        }
        setDisplayNameError('');
        return true;
    };

    const getAvatarPublicUrl = () =>
        userId ? supabase.storage.from('avatars').getPublicUrl(`${userId}/avatar.jpg`).data.publicUrl : null;

    const handleComplete = async () => {
        if (!userId) return;
        if (!validateDisplayName()) return;

        setCompleting(true);
        try {
            const avatarUrl = avatarUri ? getAvatarPublicUrl() : null;
            const { error } = await supabase
                .from('profiles')
                .update({
                    display_name: displayName.trim(),
                    ...(avatarUrl && { avatar_url: avatarUrl }),
                    ...(pushToken && { push_token: pushToken }),
                    updated_at: new Date().toISOString(),
                })
                .eq('id', userId);

            if (error) throw error;
            router.replace('/(tabs)');
        } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Could not save profile');
        } finally {
            setCompleting(false);
        }
    };

    if (!userId) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.stepIndicator}>1 of 1</Text>

                <TouchableOpacity
                    style={styles.avatarRing}
                    onPress={pickAvatar}
                    disabled={avatarUploadProgress}
                >
                    {avatarUploadProgress ? (
                        <View style={styles.avatarPlaceholder}>
                            <ActivityIndicator color={Colors.primary} />
                        </View>
                    ) : avatarUri ? (
                        <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarEmoji}>📷</Text>
                            <Text style={styles.avatarHint}>Tap to add photo</Text>
                        </View>
                    )}
                </TouchableOpacity>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Display name</Text>
                    <TextInput
                        style={[styles.input, displayNameError ? styles.inputError : null]}
                        placeholder="How your partner sees you"
                        placeholderTextColor={Colors.textSubtle}
                        value={displayName}
                        onChangeText={(t) => {
                            setDisplayName(t);
                            setDisplayNameError('');
                        }}
                        maxLength={30}
                        autoCapitalize="words"
                        editable={!completing}
                    />
                    {displayNameError ? <Text style={styles.errorText}>{displayNameError}</Text> : null}
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Notifications</Text>
                    <Text style={styles.cardBody}>
                        Pact needs notifications to remind you and your partner about daily check-ins.
                    </Text>
                    {pushToken ? (
                        <Text style={styles.cardSuccess}>✓ Notifications enabled</Text>
                    ) : notificationsDenied ? (
                        <Text style={styles.cardWarning}>
                            You can enable them later in Settings if you skip.
                        </Text>
                    ) : (
                        <TouchableOpacity style={styles.notifButton} onPress={requestNotifications}>
                            <Text style={styles.notifButtonText}>Allow Notifications</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.continueButton, completing && styles.continueDisabled]}
                    onPress={handleComplete}
                    disabled={completing}
                >
                    {completing ? (
                        <ActivityIndicator color={Colors.text} />
                    ) : (
                        <Text style={styles.continueButtonText}>Continue</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.xxl,
    },
    stepIndicator: {
        fontSize: FontSize.sm,
        color: Colors.textMuted,
        marginBottom: Spacing.xl,
    },
    avatarRing: {
        alignSelf: 'center',
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.cardAlt,
        borderWidth: 4,
        borderColor: Colors.border,
        marginBottom: Spacing.xl,
        overflow: 'hidden',
    },
    avatarPlaceholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.xs,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    avatarEmoji: {
        fontSize: 32,
    },
    avatarHint: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
    },
    inputContainer: {
        marginBottom: Spacing.xl,
    },
    label: {
        color: Colors.text,
        fontSize: FontSize.sm,
        fontWeight: '500',
        marginBottom: Spacing.sm,
    },
    input: {
        backgroundColor: Colors.cardAlt,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        color: Colors.text,
        fontSize: FontSize.md,
    },
    inputError: {
        borderColor: Colors.error,
    },
    errorText: {
        color: Colors.error,
        fontSize: FontSize.sm,
        marginTop: Spacing.xs,
    },
    card: {
        backgroundColor: Colors.card,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cardTitle: {
        fontSize: FontSize.lg,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    cardBody: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
        lineHeight: 22,
        marginBottom: Spacing.md,
    },
    cardSuccess: {
        fontSize: FontSize.sm,
        color: Colors.success,
    },
    cardWarning: {
        fontSize: FontSize.sm,
        color: Colors.warning,
    },
    notifButton: {
        backgroundColor: Colors.primary,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
    },
    notifButtonText: {
        color: Colors.text,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
    footer: {
        padding: Spacing.xl,
        paddingBottom: Spacing.xl + (Platform.OS === 'ios' ? 24 : 0),
        backgroundColor: Colors.background,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    continueButton: {
        backgroundColor: Colors.primary,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
    },
    continueDisabled: {
        opacity: 0.7,
    },
    continueButtonText: {
        color: Colors.text,
        fontSize: FontSize.lg,
        fontWeight: '600',
    },
});
