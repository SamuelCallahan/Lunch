import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';

import { Button, Field, Screen, SectionTitle, styles } from '../../src/components/ui';
import { pickLunchPhoto, useLunch } from '../../src/context/LunchContext';
import { splitList } from '../../src/lib/format';
import { colors, spacing } from '../../src/theme';

const today = () => new Date().toISOString().slice(0, 10);

export default function LogLunchScreen() {
  const { createLunch } = useLunch();
  const [name, setName] = useState('');
  const [dateEaten, setDateEaten] = useState(today());
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [score, setScore] = useState(4);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Name needed', 'Give the lunch a name before saving it.');
      return;
    }

    setSaving(true);
    try {
      await createLunch({
        name: name.trim(),
        dateEaten,
        notes: notes.trim(),
        tags: splitList(tags),
        ingredients: splitList(ingredients),
        photoUri,
        score,
      });
      setName('');
      setDateEaten(today());
      setNotes('');
      setTags('');
      setIngredients('');
      setPhotoUri(null);
      setScore(4);
      Alert.alert('Lunch saved', 'It is now part of the family lunch memory.');
    } catch (error) {
      Alert.alert('Could not save lunch', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const choosePhoto = async (source: 'camera' | 'library') => {
    try {
      const uri = await pickLunchPhoto(source);
      if (uri) {
        setPhotoUri(uri);
      }
    } catch (error) {
      Alert.alert('Photo unavailable', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <SectionTitle title="Photo" />
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={{ aspectRatio: 16 / 10, borderRadius: 8, marginBottom: spacing.md }} />
          ) : (
            <View
              style={{
                alignItems: 'center',
                aspectRatio: 16 / 9,
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
                borderRadius: 8,
                borderWidth: 1,
                justifyContent: 'center',
                marginBottom: spacing.md,
              }}
            >
              <Text style={styles.muted}>Add a lunch photo</Text>
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg }}>
            <View style={{ flex: 1 }}>
              <Button label="Camera" onPress={() => choosePhoto('camera')} variant="secondary" />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Library" onPress={() => choosePhoto('library')} variant="secondary" />
            </View>
          </View>

          <Field label="Lunch name" value={name} onChangeText={setName} placeholder="Turkey pesto wraps" />
          <Field label="Date eaten" value={dateEaten} onChangeText={setDateEaten} placeholder="YYYY-MM-DD" />
          <Field
            label="Ingredients"
            value={ingredients}
            onChangeText={setIngredients}
            placeholder="tortillas, turkey, pesto, spinach"
          />
          <Field label="Tags" value={tags} onChangeText={setTags} placeholder="quick, wraps, favorite" />
          <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="What made it work?" multiline />

          <SectionTitle title="Your rating" />
          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map((value) => (
              <Button
                key={value}
                label={`${value}`}
                onPress={() => setScore(value)}
                variant={score === value ? 'primary' : 'secondary'}
              />
            ))}
          </View>
          <View style={{ height: spacing.lg }} />
          <Button label={saving ? 'Saving...' : 'Save lunch'} onPress={save} disabled={saving} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
