import {
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, useFonts,
} from '@expo-google-fonts/inter';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { Loading } from './src/components/ui';
import { I18nProvider } from './src/i18n';
import RootNavigator from './src/navigation/RootNavigator';
import { colors, font } from './src/theme';

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.purple, background: colors.bg, text: colors.text, card: colors.white },
  fonts: {
    regular: { fontFamily: font.regular, fontWeight: '400' as const },
    medium: { fontFamily: font.medium, fontWeight: '500' as const },
    bold: { fontFamily: font.bold, fontWeight: '700' as const },
    heavy: { fontFamily: font.extrabold, fontWeight: '800' as const },
  },
};

/**
 * Sign-in, onboarding and the main app share some screen names (for example Lifestyle).
 * A fresh container per phase makes sure the old navigation state is not reused.
 */
function Navigation() {
  const { loading, me } = useAuth();
  const phase = loading ? 'loading' : !me ? 'auth' : me.profileComplete ? 'main' : 'onboarding';
  return (
    <NavigationContainer key={phase} theme={theme}>
      <StatusBar style="dark" />
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold,
  });

  return (
    <SafeAreaProvider>
      {!fontsLoaded ? (
        <Loading />
      ) : (
        <I18nProvider>
          <AuthProvider>
            <Navigation />
          </AuthProvider>
        </I18nProvider>
      )}
    </SafeAreaProvider>
  );
}
