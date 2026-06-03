import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { Button, Field, Screen, SectionTitle, styles } from '../../src/components/ui';
import { useLunch } from '../../src/context/LunchContext';
import { colors, spacing } from '../../src/theme';

export default function GroceriesScreen() {
  const { data, addGroceryItem, toggleGroceryItem } = useLunch();
  const [name, setName] = useState('');

  const activeItems = data.groceryItems.filter((item) => !item.checked);
  const checkedItems = data.groceryItems.filter((item) => item.checked);

  const add = async () => {
    try {
      await addGroceryItem(name);
      setName('');
    } catch (error) {
      Alert.alert('Could not add item', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, styles.cardBody]}>
          <Text style={styles.cardTitle}>Mom's shared list</Text>
          <Text style={styles.cardNotes}>Everyone can add ingredients; checked items stay below until the next shop.</Text>
          <Field label="Add item" value={name} onChangeText={setName} placeholder="snap peas" onSubmitEditing={add} />
          <Button label="Add to list" onPress={add} />
        </View>

        <SectionTitle title="To buy" />
        {[...activeItems, ...checkedItems].map((item) => (
          <Pressable
            key={item.id}
            onPress={async () => {
              try {
                await toggleGroceryItem(item.id);
              } catch (error) {
                Alert.alert('Could not update item', error instanceof Error ? error.message : 'Please try again.');
              }
            }}
            style={{
              alignItems: 'center',
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: 8,
              borderWidth: 1,
              flexDirection: 'row',
              gap: spacing.md,
              marginBottom: spacing.sm,
              padding: spacing.md,
            }}
          >
            <View
              style={{
                alignItems: 'center',
                backgroundColor: item.checked ? colors.primary : colors.surfaceMuted,
                borderRadius: 6,
                height: 28,
                justifyContent: 'center',
                width: 28,
              }}
            >
              <Text style={{ color: colors.surface, fontWeight: '900' }}>{item.checked ? '✓' : ''}</Text>
            </View>
            <Text
              style={{
                color: item.checked ? colors.muted : colors.text,
                flex: 1,
                fontSize: 17,
                fontWeight: '700',
                textDecorationLine: item.checked ? 'line-through' : 'none',
              }}
            >
              {item.name}
            </Text>
          </Pressable>
        ))}
        {!data.groceryItems.length && (
          <View style={[styles.card, styles.cardBody]}>
            <Text style={styles.cardTitle}>The list is empty.</Text>
            <Text style={styles.muted}>Add an item here or send ingredients from a meal idea.</Text>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
