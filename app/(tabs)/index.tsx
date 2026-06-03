import { useMemo, useState } from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';

import { Button, Chip, LoadingScreen, LunchCard, Screen, SectionTitle, styles } from '../../src/components/ui';
import { useLunch } from '../../src/context/LunchContext';
import { averageRating } from '../../src/lib/format';
import { colors, spacing } from '../../src/theme';

const filters = ['All', 'Favorites', 'Quick', 'No-cook', 'Wraps'];

export default function InspirationScreen() {
  const { data, isLoading, refresh, rateLunch } = useLunch();
  const [filter, setFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const lunches = useMemo(() => {
    return [...data.lunches]
      .filter((lunch) => {
        if (filter === 'All') {
          return true;
        }
        if (filter === 'Favorites') {
          return averageRating(lunch) >= 4.5;
        }
        return lunch.tags.map((tag) => tag.toLowerCase()).includes(filter.toLowerCase());
      })
      .sort((a, b) => averageRating(b) - averageRating(a));
  }, [data.lunches, filter]);

  const suggestion = lunches[0] ?? data.lunches[0];

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await refresh();
              setRefreshing(false);
            }}
          />
        }
      >
        <View
          style={{
            backgroundColor: colors.primaryDark,
            borderRadius: 8,
            gap: spacing.md,
            padding: spacing.lg,
          }}
        >
          <Text style={{ color: colors.surface, fontSize: 14, fontWeight: '800' }}>What should we eat?</Text>
          <Text style={{ color: colors.surface, fontSize: 28, fontWeight: '900' }}>
            {suggestion ? suggestion.name : 'Log a lunch to start'}
          </Text>
          <Text style={{ color: '#DDEAE2', fontSize: 15, lineHeight: 22 }}>
            {suggestion
              ? `${averageRating(suggestion) || 'New'} / 5 family rating. Ingredients: ${suggestion.ingredients.join(', ')}`
              : 'Your favorite lunches will show up here once the family starts rating them.'}
          </Text>
        </View>

        <SectionTitle title="Filters" />
        <View style={styles.wrapRow}>
          {filters.map((item) => (
            <Chip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
          ))}
        </View>

        <SectionTitle
          title="Lunches We Liked"
          action={
            <Text style={styles.muted}>
              {lunches.length} {lunches.length === 1 ? 'meal' : 'meals'}
            </Text>
          }
        />
        {lunches.map((lunch) => (
          <LunchCard
            key={lunch.id}
            lunch={lunch}
            onRate={async (score) => {
              try {
                await rateLunch(lunch.id, score);
              } catch (error) {
                Alert.alert('Rating failed', error instanceof Error ? error.message : 'Please try again.');
              }
            }}
          />
        ))}
        {!lunches.length && (
          <View style={[styles.card, styles.cardBody]}>
            <Text style={styles.cardTitle}>No lunches match this filter yet.</Text>
            <Text style={styles.muted}>Try logging one or switch back to All.</Text>
            <Button label="Show all" onPress={() => setFilter('All')} variant="secondary" />
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
