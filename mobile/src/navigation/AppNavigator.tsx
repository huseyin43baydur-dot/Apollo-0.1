import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuth } from '../contexts/AuthContext';
import type { AuthStackParamList, AppStackParamList, MainTabParamList } from '../types/navigation';
import { HomeIcon, ChatIcon, AvatarIcon, SettingsIcon, AdminIcon } from '../components/icons/TabIcons';

// Screens
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import AuthScreen from '../screens/AuthScreen';
import TwoFactorScreen from '../screens/TwoFactorScreen';
import LegalAgreementScreen from '../screens/LegalAgreementScreen';
import PermissionsScreen from '../screens/PermissionsScreen';
import HomeScreen from '../screens/HomeScreen';
import ChatScreen from '../screens/ChatScreen';
import AvatarScreen from '../screens/AvatarScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AdminScreen from '../screens/AdminScreen';
import LanguageScreen from '../screens/LanguageScreen';
import TwoFactorSetupScreen from '../screens/TwoFactorSetupScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const { user } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0A0E21',
          borderTopColor: '#1C2340',
          paddingBottom: 5,
          height: 60,
        },
        tabBarActiveTintColor: '#3498DB',
        tabBarInactiveTintColor: '#7F8C8D',
        tabBarLabelStyle: { fontSize: 11, marginBottom: 4 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Ana Sayfa',
          tabBarIcon: ({ color }) => <HomeIcon color={color} size={22} />,
        }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          tabBarLabel: 'Sohbet',
          tabBarIcon: ({ color }) => <ChatIcon color={color} size={22} />,
        }}
      />
      <Tab.Screen
        name="Avatar"
        component={AvatarScreen}
        options={{
          tabBarLabel: 'Avatar',
          tabBarIcon: ({ color }) => <AvatarIcon color={color} size={22} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Ayarlar',
          tabBarIcon: ({ color }) => <SettingsIcon color={color} size={22} />,
        }}
      />
      {user?.role === 'admin' && (
        <Tab.Screen
          name="Admin"
          component={AdminScreen}
          options={{
            tabBarLabel: 'Yönetici',
            tabBarIcon: ({ color }) => <AdminIcon color={color} size={22} />,
          }}
        />
      )}
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('apollo_onboarded').then((value) => {
      setHasOnboarded(value === 'true');
    });
  }, []);

  if (isLoading || hasOnboarded === null) {
    const SplashStack = createNativeStackNavigator();
    return (
      <SplashStack.Navigator screenOptions={{ headerShown: false }}>
        <SplashStack.Screen name="Splash" component={SplashScreen} />
      </SplashStack.Navigator>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthStack.Navigator screenOptions={{ headerShown: false }}>
        {!hasOnboarded && (
          <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
        <AuthStack.Screen name="Auth" component={AuthScreen} />
        <AuthStack.Screen name="TwoFactor" component={TwoFactorScreen} />
      </AuthStack.Navigator>
    );
  }

  return (
    <AppStack.Navigator screenOptions={{ headerShown: false }}>
      <AppStack.Screen name="LegalAgreement" component={LegalAgreementScreen} />
      <AppStack.Screen name="Permissions" component={PermissionsScreen} />
      <AppStack.Screen name="Main" component={MainTabs} />
      <AppStack.Screen name="Language" component={LanguageScreen} />
      <AppStack.Screen name="TwoFactorSetup" component={TwoFactorSetupScreen} />
    </AppStack.Navigator>
  );
}
