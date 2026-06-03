import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { AppData, GroceryItem, Lunch, MealIdea, Profile, Rating } from '../types';
import { isSupabaseConfigured } from '../lib/env';
import { makeId, demoUser, initialData } from '../lib/sampleData';
import { supabase } from '../lib/supabase';

type NewLunchInput = {
  name: string;
  dateEaten: string;
  notes: string;
  tags: string[];
  ingredients: string[];
  photoUri?: string | null;
  score: number;
};

type NewIdeaInput = {
  name: string;
  sourceUrl: string;
  notes: string;
  ingredients: string[];
  photoUri?: string | null;
};

type LunchContextValue = {
  data: AppData;
  user: Profile | null;
  isLoading: boolean;
  isCloudMode: boolean;
  signInWithEmail: (email: string) => Promise<string>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  createLunch: (input: NewLunchInput) => Promise<void>;
  rateLunch: (lunchId: string, score: number, notes?: string) => Promise<void>;
  createMealIdea: (input: NewIdeaInput) => Promise<void>;
  addIdeaToGroceries: (ideaId: string) => Promise<void>;
  addGroceryItem: (name: string) => Promise<void>;
  toggleGroceryItem: (id: string) => Promise<void>;
  updateProfile: (displayName: string, role: Profile['role']) => Promise<void>;
};

const STORAGE_KEY = 'lunch-family-data-v1';
const PROFILE_KEY = 'lunch-family-profile-v1';

const LunchContext = createContext<LunchContextValue | null>(null);

const normalizeProfile = (profile: any): Profile => ({
  id: profile.id,
  email: profile.email ?? '',
  displayName: profile.display_name ?? profile.displayName ?? 'Family Member',
  role: profile.role ?? 'family',
  avatarUrl: profile.avatar_url ?? profile.avatarUrl ?? null,
});

const normalizeLunch = (row: any): Lunch => ({
  id: row.id,
  name: row.name,
  dateEaten: row.date_eaten,
  notes: row.notes,
  tags: row.tags ?? [],
  ingredients: row.ingredients ?? [],
  createdBy: row.created_by,
  photos: (row.lunch_photos ?? []).map((photo: any) => ({
    id: photo.id,
    lunchId: photo.lunch_id,
    uri: photo.public_url ?? photo.uri ?? '',
    storagePath: photo.storage_path,
  })),
  ratings: (row.ratings ?? []).map((rating: any) => ({
    id: rating.id,
    lunchId: rating.lunch_id,
    userId: rating.user_id,
    score: rating.score,
    notes: rating.notes,
  })),
});

const normalizeIdea = (row: any): MealIdea => ({
  id: row.id,
  name: row.name,
  sourceUrl: row.source_url,
  notes: row.notes,
  photoUri: row.photo_url,
  ingredients: row.ingredients ?? [],
  createdBy: row.created_by,
  createdAt: row.created_at,
});

const normalizeGrocery = (row: any): GroceryItem => ({
  id: row.id,
  name: row.name,
  sourceMealIdeaId: row.source_meal_idea_id,
  addedBy: row.added_by,
  checked: row.checked,
  createdAt: row.created_at,
});

const compressImage = async (uri: string) => {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1400 } }],
    { compress: 0.72, format: ImageManipulator.SaveFormat.JPEG, base64: true },
  );

  return result;
};

export function LunchProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(initialData);
  const [user, setUser] = useState<Profile | null>(isSupabaseConfigured ? null : demoUser);
  const [isLoading, setIsLoading] = useState(true);

  const saveLocal = useCallback(async (nextData: AppData) => {
    setData(nextData);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
  }, []);

  const loadCloud = useCallback(async (profile?: Profile | null) => {
    if (!supabase) {
      return;
    }

    const [
      profilesResult,
      lunchesResult,
      ideasResult,
      groceryResult,
    ] = await Promise.all([
      supabase.from('profiles').select('*').order('display_name'),
      supabase.from('lunches').select('*, lunch_photos(*), ratings(*)').order('date_eaten', { ascending: false }),
      supabase.from('meal_ideas').select('*').order('created_at', { ascending: false }),
      supabase.from('grocery_items').select('*').order('checked').order('created_at', { ascending: false }),
    ]);

    if (profilesResult.error || lunchesResult.error || ideasResult.error || groceryResult.error) {
      throw profilesResult.error ?? lunchesResult.error ?? ideasResult.error ?? groceryResult.error;
    }

    const storageLunches = await Promise.all(
      (lunchesResult.data ?? []).map(async (row) => {
        const lunch = normalizeLunch(row);
        const photos = await Promise.all(
          lunch.photos.map(async (photo) => {
            if (!photo.storagePath || !supabase) {
              return photo;
            }
            const { data: signed } = await supabase.storage.from('lunch-photos').createSignedUrl(photo.storagePath, 60 * 60);
            return { ...photo, uri: signed?.signedUrl ?? photo.uri };
          }),
        );
        return { ...lunch, photos };
      }),
    );

    const storageIdeas = await Promise.all(
      (ideasResult.data ?? []).map(async (row) => {
        const idea = normalizeIdea(row);
        if (!idea.photoUri || !supabase) {
          return idea;
        }
        const { data: signed } = await supabase.storage.from('lunch-photos').createSignedUrl(idea.photoUri, 60 * 60);
        return { ...idea, photoUri: signed?.signedUrl ?? idea.photoUri };
      }),
    );

    setData({
      profiles: (profilesResult.data ?? []).map(normalizeProfile),
      lunches: storageLunches,
      mealIdeas: storageIdeas,
      groceryItems: (groceryResult.data ?? []).map(normalizeGrocery),
    });

    if (profile) {
      setUser(profile);
    }
  }, []);

  const refresh = useCallback(async () => {
    if (supabase && user) {
      await loadCloud(user);
      return;
    }

    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);
    setData(saved ? JSON.parse(saved) : initialData);
    setUser(savedProfile ? JSON.parse(savedProfile) : demoUser);
  }, [loadCloud, user]);

  useEffect(() => {
    let mounted = true;

    const handleAuthUrl = async (url: string) => {
      if (!supabase || !url.includes('auth-callback')) {
        return;
      }

      const parsed = Linking.parse(url);
      const code = typeof parsed.queryParams?.code === 'string' ? parsed.queryParams.code : null;

      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      }
    };

    const boot = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          await handleAuthUrl(initialUrl);
        }

        if (supabase) {
          const { data: sessionData } = await supabase.auth.getSession();
          const sessionUser = sessionData.session?.user;
          if (sessionUser) {
            const { data: profileRow } = await supabase.from('profiles').select('*').eq('id', sessionUser.id).single();
            const profile = profileRow
              ? normalizeProfile(profileRow)
              : {
                  id: sessionUser.id,
                  email: sessionUser.email ?? '',
                  displayName: sessionUser.email?.split('@')[0] ?? 'Family Member',
                  role: 'family' as const,
                };
            if (mounted) {
              setUser(profile);
              try {
                await loadCloud(profile);
              } catch {
                setData({ profiles: [profile], lunches: [], mealIdeas: [], groceryItems: [] });
              }
            }
          }
        } else {
          await refresh();
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    boot();

    const subscription = supabase?.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        setUser(null);
        return;
      }

      const nextProfile: Profile = {
        id: session.user.id,
        email: session.user.email ?? '',
        displayName: session.user.email?.split('@')[0] ?? 'Family Member',
        role: 'family',
      };
      setUser(nextProfile);
      try {
        await loadCloud(nextProfile);
      } catch {
        setData({ profiles: [nextProfile], lunches: [], mealIdeas: [], groceryItems: [] });
      }
    });

    const linkSubscription = Linking.addEventListener('url', ({ url }) => {
      handleAuthUrl(url);
    });

    return () => {
      mounted = false;
      subscription?.data.subscription.unsubscribe();
      linkSubscription.remove();
    };
  }, [loadCloud, refresh]);

  const uploadPhoto = useCallback(async (uri: string, folder: string) => {
    if (!supabase || !user) {
      return { uri, storagePath: null };
    }

    const image = await compressImage(uri);
    const storagePath = `${user.id}/${folder}/${makeId('photo')}.jpg`;
    const { decode } = await import('base64-arraybuffer');

    const { error } = await supabase.storage
      .from('lunch-photos')
      .upload(storagePath, decode(image.base64 ?? ''), {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (error) {
      throw error;
    }

    const signed = await supabase.storage.from('lunch-photos').createSignedUrl(storagePath, 60 * 60);
    return { uri: signed.data?.signedUrl ?? uri, storagePath };
  }, [user]);

  const signInWithEmail = useCallback(async (email: string) => {
    if (!supabase) {
      const localProfile = { ...demoUser, email, displayName: email.split('@')[0] || 'Demo Cook' };
      setUser(localProfile);
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(localProfile));
      return 'Demo mode is active. Add Supabase keys to .env to send a real magic link.';
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: Linking.createURL('/auth-callback') },
    });

    if (error) {
      throw error;
    }

    return 'Check your email for the magic link.';
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
      setUser(null);
      return;
    }

    setUser(demoUser);
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(demoUser));
  }, []);

  const updateProfile = useCallback(async (displayName: string, role: Profile['role']) => {
    if (!user) {
      return;
    }

    const nextProfile = { ...user, displayName, role };

    if (supabase) {
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        email: user.email,
        display_name: displayName,
        role,
      });
      if (error) {
        throw error;
      }
      setUser(nextProfile);
      await loadCloud(nextProfile);
      return;
    }

    setUser(nextProfile);
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
    await saveLocal({
      ...data,
      profiles: data.profiles.some((profile) => profile.id === user.id)
        ? data.profiles.map((profile) => (profile.id === user.id ? nextProfile : profile))
        : [...data.profiles, nextProfile],
    });
  }, [data, loadCloud, saveLocal, user]);

  const createLunch = useCallback(async (input: NewLunchInput) => {
    if (!user) {
      return;
    }

    if (supabase) {
      const { data: lunchRow, error } = await supabase
        .from('lunches')
        .insert({
          name: input.name,
          date_eaten: input.dateEaten,
          notes: input.notes,
          tags: input.tags,
          ingredients: input.ingredients,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      if (input.photoUri) {
        const uploaded = await uploadPhoto(input.photoUri, lunchRow.id);
        await supabase.from('lunch_photos').insert({
          lunch_id: lunchRow.id,
          storage_path: uploaded.storagePath,
        });
      }

      await supabase.from('ratings').upsert({
        lunch_id: lunchRow.id,
        user_id: user.id,
        score: input.score,
      });

      await loadCloud(user);
      return;
    }

    const lunchId = makeId('lunch');
    const lunch: Lunch = {
      id: lunchId,
      name: input.name,
      dateEaten: input.dateEaten,
      notes: input.notes,
      tags: input.tags,
      ingredients: input.ingredients,
      createdBy: user.id,
      photos: input.photoUri ? [{ id: makeId('photo'), lunchId, uri: input.photoUri }] : [],
      ratings: [{ id: makeId('rating'), lunchId, userId: user.id, score: input.score }],
    };

    await saveLocal({ ...data, lunches: [lunch, ...data.lunches] });
  }, [data, loadCloud, saveLocal, uploadPhoto, user]);

  const rateLunch = useCallback(async (lunchId: string, score: number, notes?: string) => {
    if (!user) {
      return;
    }

    if (supabase) {
      const { error } = await supabase.from('ratings').upsert({
        lunch_id: lunchId,
        user_id: user.id,
        score,
        notes,
      });
      if (error) {
        throw error;
      }
      await loadCloud(user);
      return;
    }

    const rating: Rating = { id: makeId('rating'), lunchId, userId: user.id, score, notes };
    await saveLocal({
      ...data,
      lunches: data.lunches.map((lunch) =>
        lunch.id === lunchId
          ? { ...lunch, ratings: [...lunch.ratings.filter((item) => item.userId !== user.id), rating] }
          : lunch,
      ),
    });
  }, [data, loadCloud, saveLocal, user]);

  const createMealIdea = useCallback(async (input: NewIdeaInput) => {
    if (!user) {
      return;
    }

    if (supabase) {
      let photoUrl = input.photoUri ?? null;
      if (input.photoUri) {
        const uploaded = await uploadPhoto(input.photoUri, 'meal-ideas');
        photoUrl = uploaded.storagePath;
      }

      const { error } = await supabase.from('meal_ideas').insert({
        name: input.name,
        source_url: input.sourceUrl,
        notes: input.notes,
        photo_url: photoUrl,
        ingredients: input.ingredients,
        created_by: user.id,
      });
      if (error) {
        throw error;
      }
      await loadCloud(user);
      return;
    }

    const idea: MealIdea = {
      id: makeId('idea'),
      name: input.name,
      sourceUrl: input.sourceUrl,
      notes: input.notes,
      photoUri: input.photoUri,
      ingredients: input.ingredients,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    };

    await saveLocal({ ...data, mealIdeas: [idea, ...data.mealIdeas] });
  }, [data, loadCloud, saveLocal, uploadPhoto, user]);

  const addGroceryItem = useCallback(async (name: string) => {
    if (!user || !name.trim()) {
      return;
    }

    if (supabase) {
      const { error } = await supabase.from('grocery_items').insert({ name: name.trim(), added_by: user.id });
      if (error) {
        throw error;
      }
      await loadCloud(user);
      return;
    }

    await saveLocal({
      ...data,
      groceryItems: [
        {
          id: makeId('grocery'),
          name: name.trim(),
          addedBy: user.id,
          checked: false,
          createdAt: new Date().toISOString(),
        },
        ...data.groceryItems,
      ],
    });
  }, [data, loadCloud, saveLocal, user]);

  const addIdeaToGroceries = useCallback(async (ideaId: string) => {
    const idea = data.mealIdeas.find((item) => item.id === ideaId);
    if (!idea || !user) {
      return;
    }

    if (supabase) {
      const { error } = await supabase.from('grocery_items').insert(
        idea.ingredients.map((name) => ({
          name,
          source_meal_idea_id: idea.id,
          added_by: user.id,
        })),
      );
      if (error) {
        throw error;
      }
      await loadCloud(user);
      return;
    }

    const groceryItems = idea.ingredients.map((name) => ({
      id: makeId('grocery'),
      name,
      sourceMealIdeaId: idea.id,
      addedBy: user.id,
      checked: false,
      createdAt: new Date().toISOString(),
    }));
    await saveLocal({ ...data, groceryItems: [...groceryItems, ...data.groceryItems] });
  }, [data, loadCloud, saveLocal, user]);

  const toggleGroceryItem = useCallback(async (id: string) => {
    const item = data.groceryItems.find((entry) => entry.id === id);
    if (!item) {
      return;
    }

    if (supabase) {
      const { error } = await supabase.from('grocery_items').update({ checked: !item.checked }).eq('id', id);
      if (error) {
        throw error;
      }
      await loadCloud(user);
      return;
    }

    await saveLocal({
      ...data,
      groceryItems: data.groceryItems.map((entry) => (entry.id === id ? { ...entry, checked: !entry.checked } : entry)),
    });
  }, [data, loadCloud, saveLocal, user]);

  const value = useMemo(
    () => ({
      data,
      user,
      isLoading,
      isCloudMode: isSupabaseConfigured,
      signInWithEmail,
      signOut,
      refresh,
      createLunch,
      rateLunch,
      createMealIdea,
      addIdeaToGroceries,
      addGroceryItem,
      toggleGroceryItem,
      updateProfile,
    }),
    [
      addGroceryItem,
      addIdeaToGroceries,
      createLunch,
      createMealIdea,
      data,
      isLoading,
      rateLunch,
      refresh,
      signInWithEmail,
      signOut,
      toggleGroceryItem,
      updateProfile,
      user,
    ],
  );

  return <LunchContext.Provider value={value}>{children}</LunchContext.Provider>;
}

export const useLunch = () => {
  const context = useContext(LunchContext);
  if (!context) {
    throw new Error('useLunch must be used inside LunchProvider');
  }
  return context;
};

export const pickLunchPhoto = async (source: 'camera' | 'library') => {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    throw new Error(source === 'camera' ? 'Camera permission is required.' : 'Photo library permission is required.');
  }

  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true });

  if (result.canceled) {
    return null;
  }

  return result.assets[0]?.uri ?? null;
};
