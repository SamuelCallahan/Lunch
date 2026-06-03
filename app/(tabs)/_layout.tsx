import { Tabs } from 'expo-router';

import { colors } from '../../src/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTitleStyle: { color: colors.text, fontWeight: '800' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inspiration', tabBarLabel: 'Inspire' }} />
      <Tabs.Screen name="log" options={{ title: 'Log Lunch', tabBarLabel: 'Log' }} />
      <Tabs.Screen name="ideas" options={{ title: 'Meal Ideas', tabBarLabel: 'Ideas' }} />
      <Tabs.Screen name="groceries" options={{ title: 'Groceries', tabBarLabel: 'Shop' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarLabel: 'Profile' }} />
    </Tabs>
  );
}
