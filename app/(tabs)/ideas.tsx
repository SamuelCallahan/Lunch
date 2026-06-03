import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';

import { Button, Field, Screen, SectionTitle, styles } from '../../src/components/ui';
import { pickLunchPhoto, useLunch } from '../../src/context/LunchContext';
import { splitList } from '../../src/lib/format';
import { colors, spacing } from '../../src/theme';

export default function IdeasScreen() {
  const { data, createMealIdea, addIdeaToGroceries } = useLunch();
  const [name, setName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const saveIdea = async () => {
    if (!name.trim()) {
      Alert.alert('Idea name needed', 'Give this lunch idea a name.');
      return;
    }

    try {
      await createMealIdea({
        name: name.trim(),
        sourceUrl: sourceUrl.trim(),
        notes: notes.trim(),
        ingredients: splitList(ingredients),
        photoUri,
      });
      setName('');
      setSourceUrl('');
      setNotes('');
      setIngredients('');
      setPhotoUri(null);
    } catch (error) {
      Alert.alert('Could not save idea', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <SectionTitle title="Capture an idea" />
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={{ aspectRatio: 16 / 9, borderRadius: 8, marginBottom: spacing.md }} />
          ) : null}
          <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button
                label="Add photo"
                variant="secondary"
                onPress={async () => {
                  try {
                    const uri = await pickLunchPhoto('library');
                    if (uri) {
                      setPhotoUri(uri);
                    }
                  } catch (error) {
                    Alert.alert('Photo unavailable', error instanceof Error ? error.message : 'Please try again.');
                  }
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Use camera"
                variant="secondary"
                onPress={async () => {
                  try {
                    const uri = await pickLunchPhoto('camera');
                    if (uri) {
                      setPhotoUri(uri);
                    }
                  } catch (error) {
                    Alert.alert('Camera unavailable', error instanceof Error ? error.message : 'Please try again.');
                  }
                }}
              />
            </View>
          </View>
          <Field label="Meal idea" value={name} onChangeText={setName} placeholder="Soba noodle boxes" />
          <Field label="Source link" value={sourceUrl} onChangeText={setSourceUrl} placeholder="https://..." />
          <Field
            label="Food components"
            value={ingredients}
            onChangeText={setIngredients}
            placeholder="soba noodles, edamame, carrots"
          />
          <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Why it looked good" multiline />
          <Button label="Save idea" onPress={saveIdea} />

          <SectionTitle title="Saved ideas" />
          {data.mealIdeas.map((idea) => (
            <View key={idea.id} style={[styles.card, styles.cardBody]}>
              {idea.photoUri ? <Image source={{ uri: idea.photoUri }} style={{ aspectRatio: 16 / 9, borderRadius: 8 }} /> : null}
              <Text style={styles.cardTitle}>{idea.name}</Text>
              {!!idea.notes && <Text style={styles.cardNotes}>{idea.notes}</Text>}
              {!!idea.sourceUrl && <Text style={{ color: colors.primaryDark }}>{idea.sourceUrl}</Text>}
              <Text style={styles.ingredients}>{idea.ingredients.join(', ')}</Text>
              <Button
                label="Add ingredients to groceries"
                variant="secondary"
                onPress={async () => {
                  try {
                    await addIdeaToGroceries(idea.id);
                    Alert.alert('Added', 'Ingredients are on the grocery list.');
                  } catch (error) {
                    Alert.alert('Could not add groceries', error instanceof Error ? error.message : 'Please try again.');
                  }
                }}
              />
            </View>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
