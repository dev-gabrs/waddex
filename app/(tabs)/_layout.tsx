import { Tabs } from 'expo-router';

import { colors, fonts } from '../../lib/theme';

export default function TabsLayout() {
  return (
    // No icons yet: hide the placeholder icon and show only the tab names.
    <Tabs
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.title },
        tabBarIconStyle: { display: 'none' },
        tabBarInactiveTintColor: colors.textSecondary,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Feed' }} />
      <Tabs.Screen name="search" options={{ title: 'Buscar' }} />
      <Tabs.Screen name="library" options={{ title: 'Minha lista' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
