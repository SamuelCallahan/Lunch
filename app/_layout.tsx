import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LunchProvider } from '../src/context/LunchContext';
import { colors } from '../src/theme';

export default function RootLayout() {
  return (
    <LunchProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </LunchProvider>
  );
}
