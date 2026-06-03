import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';

import { Button, Field, Screen, SectionTitle, styles } from '../../src/components/ui';
import { useLunch } from '../../src/context/LunchContext';
import { colors, spacing } from '../../src/theme';
import { Profile } from '../../src/types';

export default function ProfileScreen() {
  const { user, isCloudMode, signInWithEmail, signOut, updateProfile, data } = useLunch();
  const [email, setEmail] = useState(user?.email ?? '');
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [role, setRole] = useState<Profile['role']>(user?.role ?? 'family');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setEmail(user?.email ?? '');
    setDisplayName(user?.displayName ?? '');
    setRole(user?.role ?? 'family');
  }, [user]);

  const login = async () => {
    try {
      const nextMessage = await signInWithEmail(email.trim());
      setMessage(nextMessage);
    } catch (error) {
      Alert.alert('Sign in failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const save = async () => {
    try {
      await updateProfile(displayName.trim() || 'Family Member', role);
      setMessage('Profile saved.');
    } catch (error) {
      Alert.alert('Profile failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, styles.cardBody]}>
          <Text style={styles.cardTitle}>{isCloudMode ? 'Cloud sync ready' : 'Demo mode'}</Text>
          <Text style={styles.cardNotes}>
            {isCloudMode
              ? 'Supabase keys are configured. Sign in with a family email magic link.'
              : 'This app is running locally until you add Supabase keys in .env.'}
          </Text>
          {!!message && <Text style={{ color: colors.primaryDark, fontWeight: '700' }}>{message}</Text>}
        </View>

        <SectionTitle title="Account" />
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Button label={isCloudMode ? 'Send magic link' : 'Use demo profile'} onPress={login} />

        <SectionTitle title="Profile" />
        <Field label="Display name" value={displayName} onChangeText={setDisplayName} placeholder="Mom" />
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
          {(['parent', 'kid', 'family'] as const).map((item) => (
            <View key={item} style={{ flex: 1 }}>
              <Button label={item} onPress={() => setRole(item)} variant={role === item ? 'primary' : 'secondary'} />
            </View>
          ))}
        </View>
        <Button label="Save profile" onPress={save} variant="secondary" />

        <SectionTitle title="Family data" />
        <View style={[styles.card, styles.cardBody]}>
          <Text style={styles.ingredients}>
            {data.lunches.length} lunches, {data.mealIdeas.length} ideas, {data.groceryItems.length} grocery items
          </Text>
          <Text style={styles.ingredients}>{data.profiles.length} family profile records visible</Text>
        </View>

        <SectionTitle title="Setup links" />
        <View style={{ gap: spacing.sm }}>
          <Button label="Open Expo docs" variant="secondary" onPress={() => Linking.openURL('https://docs.expo.dev/')} />
          <Button label="Open Supabase" variant="secondary" onPress={() => Linking.openURL('https://supabase.com/dashboard')} />
          <Button
            label="Sign out"
            variant="ghost"
            onPress={async () => {
              await signOut();
              setMessage('Signed out.');
            }}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}
