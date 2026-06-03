import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { averageRating, dateLabel } from '../lib/format';
import { colors, spacing } from '../theme';
import { Lunch } from '../types';

export function Screen({ children }: { children: React.ReactNode }) {
  return <View style={styles.screen}>{children}</View>;
}

export function LoadingScreen() {
  return (
    <View style={[styles.screen, styles.center]}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.muted}>Loading lunch plans...</Text>
    </View>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionText}>{title}</Text>
      {action}
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        style={[styles.input, props.multiline && styles.multiline]}
        {...props}
      />
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[`${variant}Button`],
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonText, variant !== 'primary' && styles.secondaryButtonText]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={[styles.chip, selected && styles.selectedChip]}>
      <Text style={[styles.chipText, selected && styles.selectedChipText]}>{label}</Text>
    </Pressable>
  );
}

export function LunchCard({ lunch, onRate }: { lunch: Lunch; onRate?: (score: number) => void }) {
  const photo = lunch.photos[0]?.uri;
  const rating = averageRating(lunch);

  return (
    <View style={styles.card}>
      {photo ? <Image source={{ uri: photo }} style={styles.cardImage} /> : <View style={styles.imagePlaceholder} />}
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleWrap}>
            <Text style={styles.cardTitle}>{lunch.name}</Text>
            <Text style={styles.muted}>{dateLabel(lunch.dateEaten)}</Text>
          </View>
          <Text style={styles.rating}>{rating ? `${rating}/5` : 'New'}</Text>
        </View>
        {!!lunch.notes && <Text style={styles.cardNotes}>{lunch.notes}</Text>}
        <View style={styles.wrapRow}>
          {lunch.tags.slice(0, 4).map((tag) => (
            <Chip key={tag} label={tag} />
          ))}
        </View>
        <Text style={styles.ingredients}>{lunch.ingredients.join(', ')}</Text>
        {onRate && (
          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map((score) => (
              <Pressable key={score} style={styles.ratingButton} onPress={() => onRate(score)}>
                <Text style={styles.ratingButtonText}>{score}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'center',
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 120,
  },
  sectionTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  sectionText: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '800',
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
  },
  fieldWrap: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  multiline: {
    minHeight: 92,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  button: {
    alignItems: 'center',
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: spacing.lg,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: 1,
  },
  ghostButton: {
    backgroundColor: 'transparent',
  },
  buttonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButtonText: {
    color: colors.primaryDark,
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.45,
  },
  chip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selectedChip: {
    backgroundColor: colors.primary,
  },
  chipText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  selectedChipText: {
    color: colors.surface,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  cardImage: {
    aspectRatio: 16 / 10,
    backgroundColor: colors.surfaceMuted,
    width: '100%',
  },
  imagePlaceholder: {
    aspectRatio: 16 / 8,
    backgroundColor: colors.surfaceMuted,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  cardBody: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  cardHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  cardTitleWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  rating: {
    color: colors.gold,
    fontSize: 18,
    fontWeight: '900',
  },
  cardNotes: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  ingredients: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ratingButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  ratingButtonText: {
    color: colors.primaryDark,
    fontWeight: '900',
  },
});
