import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService from '../services/apiService';
import { useAuth } from './AuthContext';

interface AvatarSettings {
  id?: string;
  avatarType: 'default' | 'professional' | 'casual' | 'futuristic' | 'anime';
  skinColor: string;
  hairColor: string;
  eyeColor: string;
  clothingColor: string;
  animationSpeed: number;
  lipSyncEnabled: boolean;
  faceTrackingEnabled: boolean;
  learningEnabled: boolean;
  gestureIntensity: number;
}

interface AvatarContextType {
  settings: AvatarSettings;
  currentAnimation: string;
  isSpeaking: boolean;
  isListening: boolean;
  isThinking: boolean;
  userFacePosition: { x: number; y: number } | null;
  updateSettings: (updates: Partial<AvatarSettings>) => Promise<void>;
  setAnimation: (animation: string) => void;
  setSpeaking: (speaking: boolean) => void;
  setListening: (listening: boolean) => void;
  setThinking: (thinking: boolean) => void;
  setUserFacePosition: (pos: { x: number; y: number } | null) => void;
  recordInteraction: (type: string, data?: object) => void;
}

const DEFAULT_SETTINGS: AvatarSettings = {
  avatarType: 'default',
  skinColor: '#F5CBA7',
  hairColor: '#2C3E50',
  eyeColor: '#2980B9',
  clothingColor: '#3498DB',
  animationSpeed: 1.0,
  lipSyncEnabled: true,
  faceTrackingEnabled: true,
  learningEnabled: true,
  gestureIntensity: 1.0,
};

const AvatarContext = createContext<AvatarContextType | undefined>(undefined);

export function AvatarProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [settings, setSettings] = useState<AvatarSettings>(DEFAULT_SETTINGS);
  const [currentAnimation, setCurrentAnimation] = useState('idle');
  const [isSpeaking, setSpeakingState] = useState(false);
  const [isListening, setListeningState] = useState(false);
  const [isThinking, setThinkingState] = useState(false);
  const [userFacePosition, setFacePosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadAvatarSettings();
    }
  }, [isAuthenticated]);

  async function loadAvatarSettings() {
    try {
      const response = await apiService.get('/avatar/settings');
      if (response.settings) {
        const s = response.settings;
        setSettings({
          avatarType: s.avatar_type || DEFAULT_SETTINGS.avatarType,
          skinColor: s.skin_color || DEFAULT_SETTINGS.skinColor,
          hairColor: s.hair_color || DEFAULT_SETTINGS.hairColor,
          eyeColor: s.eye_color || DEFAULT_SETTINGS.eyeColor,
          clothingColor: s.clothing_color || DEFAULT_SETTINGS.clothingColor,
          animationSpeed: s.animation_speed || DEFAULT_SETTINGS.animationSpeed,
          lipSyncEnabled: !!s.lip_sync_enabled,
          faceTrackingEnabled: !!s.face_tracking_enabled,
          learningEnabled: !!s.learning_enabled,
          gestureIntensity: s.gesture_intensity || DEFAULT_SETTINGS.gestureIntensity,
        });
      }
    } catch (_e) {
      // Use defaults on error
    }
  }

  async function updateSettings(updates: Partial<AvatarSettings>) {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);

    try {
      await apiService.patch('/avatar/settings', {
        avatarType: newSettings.avatarType,
        skinColor: newSettings.skinColor,
        hairColor: newSettings.hairColor,
        eyeColor: newSettings.eyeColor,
        clothingColor: newSettings.clothingColor,
        animationSpeed: newSettings.animationSpeed,
        lipSyncEnabled: newSettings.lipSyncEnabled,
        faceTrackingEnabled: newSettings.faceTrackingEnabled,
        learningEnabled: newSettings.learningEnabled,
        gestureIntensity: newSettings.gestureIntensity,
      });
    } catch (_e) {
      // Ignore update errors
    }
  }

  function setAnimation(animation: string) {
    setCurrentAnimation(animation);
  }

  function setSpeaking(speaking: boolean) {
    setSpeakingState(speaking);
    if (speaking) {
      setCurrentAnimation('speaking');
    } else {
      setCurrentAnimation('idle');
    }
  }

  function setListening(listening: boolean) {
    setListeningState(listening);
    if (listening) {
      setCurrentAnimation('listening');
    } else if (!isSpeaking) {
      setCurrentAnimation('idle');
    }
  }

  function setThinking(thinking: boolean) {
    setThinkingState(thinking);
    if (thinking) {
      setCurrentAnimation('thinking');
    }
  }

  function setUserFacePosition(pos: { x: number; y: number } | null) {
    setFacePosition(pos);
  }

  function recordInteraction(type: string, data?: object) {
    if (!isAuthenticated) return;
    apiService.post('/avatar/interaction', { interactionType: type, data }).catch(() => {});
  }

  return (
    <AvatarContext.Provider value={{
      settings,
      currentAnimation,
      isSpeaking,
      isListening,
      isThinking,
      userFacePosition,
      updateSettings,
      setAnimation,
      setSpeaking,
      setListening,
      setThinking,
      setUserFacePosition,
      recordInteraction,
    }}>
      {children}
    </AvatarContext.Provider>
  );
}

export function useAvatar() {
  const context = useContext(AvatarContext);
  if (!context) throw new Error('useAvatar must be used within AvatarProvider');
  return context;
}
