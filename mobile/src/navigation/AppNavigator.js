import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAppContext } from '../context/AppContext';
import { ActivityIndicator, View } from 'react-native';

// Screens
import AvatarSelectionScreen from '../screens/AvatarSelectionScreen';
import AgeInputScreen from '../screens/AgeInputScreen';
import ChatScreen from '../screens/ChatScreen';
import SettingsScreen from '../screens/SettingsScreen';
import LoginScreen from '../screens/LoginScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#1a1a2e',
          borderTopColor: '#16213e',
        },
        tabBarActiveTintColor: '#e94560',
        tabBarInactiveTintColor: '#888',
        headerStyle: { backgroundColor: '#1a1a2e' },
        headerTintColor: '#fff',
      }}
    >
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{ title: 'Apollo', tabBarLabel: 'Chat' }}
      />
      <Tab.Screen
        name="Avatar"
        component={AvatarSelectionScreen}
        options={{ title: 'Avatar Seç', tabBarLabel: 'Avatar' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Ayarlar', tabBarLabel: 'Ayarlar' }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { user, isLoading } = useAppContext();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a2e' }}>
        <ActivityIndicator size="large" color="#e94560" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="AgeInput" component={AgeInputScreen} />
          <Stack.Screen name="AvatarSelection" component={AvatarSelectionScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="AgeInput" component={AgeInputScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
