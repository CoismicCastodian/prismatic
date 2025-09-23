import { Tabs } from 'expo-router';
import GlassTabBar from '../../components/GlassTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarShowLabel: false }}
      tabBar={(props) => <GlassTabBar {...props} />}
    >
      <Tabs.Screen name="spirituality" />
      <Tabs.Screen name="exercise" />
      <Tabs.Screen name="nutrition" />
      <Tabs.Screen name="journal" />
      {/* hidden tab; opened by the center + */}
      <Tabs.Screen name="quickc" options={{ href: null }} />
    </Tabs>
  );
}