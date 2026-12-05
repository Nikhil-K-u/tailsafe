import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { UpdateBanner } from '../components/UpdateBanner';
import { Loading } from '../components/ui';
import { colors } from '../components/theme';

function RootNavigator() {
  const { user, initializing } = useAuth();
  if (initializing) return <Loading />;
  const signedIn = !!user;

  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.bg },
      }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="pets/new" options={{ title: 'Add a pet', presentation: 'modal' }} />
        <Stack.Screen name="pets/[id]" options={{ title: 'Pet' }} />
        <Stack.Screen name="claims/new" options={{ title: 'Submit a claim', presentation: 'modal' }} />
        <Stack.Screen name="claims/[id]" options={{ title: 'Claim' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <View style={{ flex: 1 }}>
          <StatusBar style="dark" />
          <RootNavigator />
          <UpdateBanner />
        </View>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
