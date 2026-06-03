import { AppData, Profile } from '../types';

export const demoUser: Profile = {
  id: 'demo-user',
  email: 'demo@family.local',
  displayName: 'Demo Cook',
  role: 'family',
};

export const initialData: AppData = {
  profiles: [demoUser],
  lunches: [
    {
      id: 'lunch-1',
      name: 'Turkey pesto wraps',
      dateEaten: new Date().toISOString().slice(0, 10),
      notes: 'Fast, crunchy, and easy to repeat on busy school days.',
      tags: ['quick', 'wraps', 'favorite'],
      ingredients: ['tortillas', 'turkey', 'pesto', 'spinach', 'cucumber'],
      createdBy: demoUser.id,
      photos: [],
      ratings: [{ id: 'rating-1', lunchId: 'lunch-1', userId: demoUser.id, score: 5 }],
    },
    {
      id: 'lunch-2',
      name: 'Snack plate lunch',
      dateEaten: new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10),
      notes: 'Best when there is hummus and something salty.',
      tags: ['no-cook', 'grazing'],
      ingredients: ['hummus', 'pita', 'cheddar', 'apples', 'snap peas'],
      createdBy: demoUser.id,
      photos: [],
      ratings: [{ id: 'rating-2', lunchId: 'lunch-2', userId: demoUser.id, score: 4 }],
    },
  ],
  mealIdeas: [
    {
      id: 'idea-1',
      name: 'Soba noodle boxes',
      sourceUrl: '',
      notes: 'Could be good cold with edamame and carrots.',
      photoUri: null,
      ingredients: ['soba noodles', 'edamame', 'carrots', 'sesame dressing'],
      createdBy: demoUser.id,
      createdAt: new Date().toISOString(),
    },
  ],
  groceryItems: [
    {
      id: 'grocery-1',
      name: 'pesto',
      addedBy: demoUser.id,
      checked: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'grocery-2',
      name: 'edamame',
      sourceMealIdeaId: 'idea-1',
      addedBy: demoUser.id,
      checked: false,
      createdAt: new Date().toISOString(),
    },
  ],
};

export const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
