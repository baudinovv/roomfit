import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useAuth } from '../auth/AuthContext';
import { Loading } from '../components/ui';
import { useI18n } from '../i18n';
import BasicsScreen from '../screens/BasicsScreen';
import BlockedScreen from '../screens/BlockedScreen';
import ChatScreen from '../screens/ChatScreen';
import ChatsScreen from '../screens/ChatsScreen';
import CodeScreen from '../screens/CodeScreen';
import EmailScreen from '../screens/EmailScreen';
import LifestyleScreen from '../screens/LifestyleScreen';
import ListingDetailScreen from '../screens/ListingDetailScreen';
import ListingFormScreen from '../screens/ListingFormScreen';
import ListingsScreen from '../screens/ListingsScreen';
import MatchesScreen from '../screens/MatchesScreen';
import MyListingsScreen from '../screens/MyListingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ReportScreen from '../screens/ReportScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import { colors, font } from '../theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  Matches: ['people', 'people-outline'],
  Listings: ['home', 'home-outline'],
  Chats: ['chatbubbles', 'chatbubbles-outline'],
  Profile: ['person-circle', 'person-circle-outline'],
};

function Tabs() {
  const { t } = useI18n();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.purple,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: font.semibold, fontSize: 11 },
        tabBarStyle: { borderTopColor: colors.lavender, height: 64, paddingTop: 6 },
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: font.extrabold, fontSize: 24, color: colors.navy },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={TAB_ICONS[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Matches" component={MatchesScreen} options={{ title: t('tabs.matches'), headerShown: false }} />
      <Tab.Screen name="Listings" component={ListingsScreen} options={{ title: t('tabs.listings') }} />
      <Tab.Screen name="Chats" component={ChatsScreen} options={{ title: t('tabs.chats') }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: t('tabs.profile') }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { loading, me } = useAuth();
  const { t } = useI18n();

  if (loading) return <Loading />;

  const screenOptions = {
    headerTintColor: colors.purple,
    headerTitleStyle: { color: colors.navy, fontFamily: font.bold },
    headerShadowVisible: false,
    headerBackTitle: t('common.back'),
    contentStyle: { backgroundColor: colors.bg },
  };

  if (!me) {
    return (
      <Stack.Navigator key="auth" screenOptions={screenOptions}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Email" component={EmailScreen} options={{ title: '' }} />
        <Stack.Screen name="Code" component={CodeScreen} options={{ title: '' }} />
      </Stack.Navigator>
    );
  }

  if (!me.profileComplete) {
    const hasBasics = !!me.name && !!me.age && !!me.gender;
    return (
      <Stack.Navigator key="onboarding" screenOptions={screenOptions}>
        {!hasBasics && (
          <Stack.Screen name="Basics" component={BasicsScreen} initialParams={{ mode: 'onboarding' }}
            options={{ title: t('basics.title') }} />
        )}
        <Stack.Screen name="Lifestyle" component={LifestyleScreen} initialParams={{ mode: 'onboarding' }}
          options={{ title: t('lifestyle.title') }} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator key="main" screenOptions={screenOptions}>
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params.title ?? '' })} />
      <Stack.Screen name="ListingDetail" component={ListingDetailScreen} options={{ title: '' }} />
      <Stack.Screen name="ListingForm" component={ListingFormScreen}
        options={({ route }) => ({ title: route.params?.id ? t('listings.form.editTitle') : t('listings.form.newTitle') })} />
      <Stack.Screen name="MyListings" component={MyListingsScreen} options={{ title: t('listings.mine') }} />
      <Stack.Screen name="Basics" component={BasicsScreen} options={{ title: t('profile.editBasics') }} />
      <Stack.Screen name="Lifestyle" component={LifestyleScreen} options={{ title: t('lifestyle.title') }} />
      <Stack.Screen name="Blocked" component={BlockedScreen} options={{ title: t('profile.blocked') }} />
      <Stack.Screen name="Report" component={ReportScreen}
        options={{ title: t('report.title'), presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
