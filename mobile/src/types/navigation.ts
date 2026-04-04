import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

// ── Unauthenticated stack ─────────────────────────────────────────────────
export type AuthStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  TwoFactor: { email: string; password: string };
};

// ── Authenticated stack ───────────────────────────────────────────────────
export type AppStackParamList = {
  LegalAgreement: undefined;
  Permissions: undefined;
  Main: undefined;
  Language: undefined;
  TwoFactorSetup: undefined;
};

// ── Main tab bar ──────────────────────────────────────────────────────────
export type MainTabParamList = {
  Home: undefined;
  Chat: undefined;
  Avatar: undefined;
  Settings: undefined;
  Admin: undefined;
};

// ── Convenience navigation prop types ────────────────────────────────────
export type AuthNavProp = NativeStackNavigationProp<AuthStackParamList>;
export type AppNavProp = NativeStackNavigationProp<AppStackParamList>;
export type TabNavProp = BottomTabNavigationProp<MainTabParamList>;
