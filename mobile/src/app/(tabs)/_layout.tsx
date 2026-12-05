import { Tabs } from 'expo-router/tabs';
import { Text } from 'react-native';
import { colors } from '../../components/theme';

const icon = (emoji: string) => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        headerTitleStyle: { color: colors.text },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('🏠') }} />
      <Tabs.Screen name="pets" options={{ title: 'My Pets', tabBarIcon: icon('🐶') }} />
      <Tabs.Screen name="plans" options={{ title: 'Plans', tabBarIcon: icon('🛡️') }} />
      <Tabs.Screen name="claims" options={{ title: 'Claims', tabBarIcon: icon('📄') }} />
      <Tabs.Screen name="assistant" options={{ title: 'Assistant', tabBarIcon: icon('💬') }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon('👤') }} />
    </Tabs>
  );
}
