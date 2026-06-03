export type Role = 'parent' | 'kid' | 'family';

export type Profile = {
  id: string;
  email: string;
  displayName: string;
  role: Role;
  avatarUrl?: string | null;
};

export type LunchPhoto = {
  id: string;
  lunchId: string;
  uri: string;
  storagePath?: string | null;
};

export type Rating = {
  id: string;
  lunchId: string;
  userId: string;
  score: number;
  notes?: string | null;
};

export type Lunch = {
  id: string;
  name: string;
  dateEaten: string;
  notes?: string | null;
  tags: string[];
  ingredients: string[];
  createdBy: string;
  photos: LunchPhoto[];
  ratings: Rating[];
};

export type MealIdea = {
  id: string;
  name: string;
  sourceUrl?: string | null;
  notes?: string | null;
  photoUri?: string | null;
  ingredients: string[];
  createdBy: string;
  createdAt: string;
};

export type GroceryItem = {
  id: string;
  name: string;
  sourceMealIdeaId?: string | null;
  addedBy: string;
  checked: boolean;
  createdAt: string;
};

export type AppData = {
  profiles: Profile[];
  lunches: Lunch[];
  mealIdeas: MealIdea[];
  groceryItems: GroceryItem[];
};
