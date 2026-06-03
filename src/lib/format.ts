import { Lunch } from '../types';

export const splitList = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const averageRating = (lunch: Lunch) => {
  if (!lunch.ratings.length) {
    return 0;
  }

  const total = lunch.ratings.reduce((sum, rating) => sum + rating.score, 0);
  return Math.round((total / lunch.ratings.length) * 10) / 10;
};

export const dateLabel = (isoDate: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${isoDate}T12:00:00`));
