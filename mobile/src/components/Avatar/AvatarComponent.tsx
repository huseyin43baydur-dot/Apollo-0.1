import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  Rect,
  Path,
  G,
  Defs,
  RadialGradient,
  Stop,
  LinearGradient,
} from 'react-native-svg';
import { useAvatar } from '../../contexts/AvatarContext';

interface AvatarComponentProps {
  width?: number;
  height?: number;
  showFullBody?: boolean;
}

export default function AvatarComponent({
  width = 200,
  height = 350,
  showFullBody = true,
}: AvatarComponentProps) {
  const { settings, currentAnimation, isSpeaking, isListening, isThinking, userFacePosition } = useAvatar();

  // Animation values
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const headTiltAnim = useRef(new Animated.Value(0)).current;
  const mouthAnim = useRef(new Animated.Value(0)).current;
  const armSwingAnim = useRef(new Animated.Value(0)).current;
  const bodySwayAnim = useRef(new Animated.Value(0)).current;
  const breathAnim = useRef(new Animated.Value(0)).current;
  const lipSyncAnim = useRef(new Animated.Value(0)).current;

  const [eyeOpen, setEyeOpen] = useState(true);
  const [mouthOpenness, setMouthOpenness] = useState(0);

  // Breathing animation (always running)
  useEffect(() => {
    const breath = Animated.loop(
      Animated.sequence([
        Animated.timing(breathAnim, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(breathAnim, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    breath.start();
    return () => breath.stop();
  }, []);

  // Blinking animation
  useEffect(() => {
    const blink = Animated.loop(
      Animated.sequence([
        Animated.delay(3000 + Math.random() * 2000),
        Animated.timing(blinkAnim, { toValue: 0.1, duration: 80, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
      ])
    );
    blink.start();
    return () => blink.stop();
  }, []);

  // Speaking animation (lip sync)
  useEffect(() => {
    if (isSpeaking && settings.lipSyncEnabled) {
      const lipSync = Animated.loop(
        Animated.sequence([
          Animated.timing(lipSyncAnim, { toValue: 1, duration: 150 + Math.random() * 100, useNativeDriver: false }),
          Animated.timing(lipSyncAnim, { toValue: 0.3, duration: 100, useNativeDriver: false }),
          Animated.timing(lipSyncAnim, { toValue: 0.8, duration: 180, useNativeDriver: false }),
          Animated.timing(lipSyncAnim, { toValue: 0, duration: 120, useNativeDriver: false }),
        ])
      );
      lipSync.start();
      return () => lipSync.stop();
    } else {
      Animated.timing(lipSyncAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
    }
  }, [isSpeaking]);

  // Head tracking: follow user face position
  useEffect(() => {
    if (userFacePosition && settings.faceTrackingEnabled) {
      const normalizedX = (userFacePosition.x - 0.5) * 20;
      Animated.spring(headTiltAnim, {
        toValue: normalizedX,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(headTiltAnim, { toValue: 0, friction: 5, tension: 40, useNativeDriver: true }).start();
    }
  }, [userFacePosition]);

  // Animation state: arm swinging
  useEffect(() => {
    let anim: Animated.CompositeAnimation | null = null;
    if (currentAnimation === 'speaking') {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(armSwingAnim, { toValue: 15, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(armSwingAnim, { toValue: -5, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      );
    } else if (currentAnimation === 'thinking') {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(armSwingAnim, { toValue: 5, duration: 1000, useNativeDriver: true }),
          Animated.timing(armSwingAnim, { toValue: -5, duration: 1000, useNativeDriver: true }),
        ])
      );
    } else {
      Animated.spring(armSwingAnim, { toValue: 0, friction: 5, tension: 40, useNativeDriver: true }).start();
    }
    if (anim) { anim.start(); return () => anim!.stop(); }
  }, [currentAnimation]);

  // Body sway animation
  useEffect(() => {
    const sway = Animated.loop(
      Animated.sequence([
        Animated.timing(bodySwayAnim, { toValue: 3, duration: 3000, easing: Easing.inOut(Easing.sine), useNativeDriver: true }),
        Animated.timing(bodySwayAnim, { toValue: -3, duration: 3000, easing: Easing.inOut(Easing.sine), useNativeDriver: true }),
      ])
    );
    sway.start();
    return () => sway.stop();
  }, []);

  const breathScale = breathAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.015],
  });

  const { skinColor, hairColor, eyeColor, clothingColor } = settings;
  const scale = width / 200;

  return (
    <Animated.View style={[styles.container, { width, height }]}>
      <Animated.View style={{
        transform: [
          { translateX: headTiltAnim },
          { scale: breathScale },
          { translateX: bodySwayAnim },
        ],
      }}>
        <Svg width={width} height={height} viewBox="0 0 200 350">
          <Defs>
            <RadialGradient id="skinGrad" cx="50%" cy="40%" r="60%">
              <Stop offset="0%" stopColor={lightenColor(skinColor, 20)} />
              <Stop offset="100%" stopColor={skinColor} />
            </RadialGradient>
            <LinearGradient id="bodyGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={lightenColor(clothingColor, 15)} />
              <Stop offset="100%" stopColor={clothingColor} />
            </LinearGradient>
            <LinearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={lightenColor(hairColor, 20)} />
              <Stop offset="100%" stopColor={hairColor} />
            </LinearGradient>
          </Defs>

          {/* === BODY === */}
          {showFullBody && (
            <G>
              {/* Torso */}
              <Rect x="65" y="155" width="70" height="90" rx="12" fill="url(#bodyGrad)" />
              {/* Neck */}
              <Rect x="88" y="140" width="24" height="22" rx="8" fill="url(#skinGrad)" />

              {/* Left Arm */}
              <Animated.View style={{ transform: [{ rotate: armSwingAnim.interpolate({ inputRange: [-15, 15], outputRange: ['-15deg', '15deg'] }) }] }}>
                <G>
                  <Rect x="35" y="158" width="30" height="12" rx="6" fill="url(#bodyGrad)" transform="rotate(10, 50, 164)" />
                  <Ellipse cx="38" cy="168" rx="9" ry="14" fill="url(#skinGrad)" transform="rotate(10, 38, 168)" />
                  {/* Left hand */}
                  <Ellipse cx="36" cy="182" rx="8" ry="7" fill="url(#skinGrad)" />
                </G>
              </Animated.View>

              {/* Right Arm */}
              <Animated.View style={{ transform: [{ rotate: armSwingAnim.interpolate({ inputRange: [-15, 15], outputRange: ['15deg', '-15deg'] }) }] }}>
                <G>
                  <Rect x="135" y="158" width="30" height="12" rx="6" fill="url(#bodyGrad)" transform="rotate(-10, 150, 164)" />
                  <Ellipse cx="162" cy="168" rx="9" ry="14" fill="url(#skinGrad)" transform="rotate(-10, 162, 168)" />
                  {/* Right hand */}
                  <Ellipse cx="164" cy="182" rx="8" ry="7" fill="url(#skinGrad)" />
                </G>
              </Animated.View>

              {/* Legs */}
              {/* Left leg */}
              <Rect x="72" y="240" width="25" height="70" rx="10" fill={darkenColor(clothingColor, 15)} />
              {/* Right leg */}
              <Rect x="103" y="240" width="25" height="70" rx="10" fill={darkenColor(clothingColor, 15)} />
              {/* Left foot */}
              <Ellipse cx="84" cy="312" rx="15" ry="8" fill="#2C3E50" />
              {/* Right foot */}
              <Ellipse cx="116" cy="312" rx="15" ry="8" fill="#2C3E50" />

              {/* Belt */}
              <Rect x="65" y="235" width="70" height="10" rx="4" fill={darkenColor(clothingColor, 25)} />

              {/* Shirt details */}
              <Path d="M100 160 L100 220" stroke={darkenColor(clothingColor, 30)} strokeWidth="1.5" strokeOpacity="0.5" />
            </G>
          )}

          {/* === HEAD === */}
          {/* Hair back */}
          <Ellipse cx="100" cy="92" rx="48" ry="52" fill="url(#hairGrad)" />

          {/* Face */}
          <Ellipse cx="100" cy="100" rx="44" ry="48" fill="url(#skinGrad)" />

          {/* Hair top */}
          <Path
            d={`M56 85 Q60 45 100 42 Q140 45 144 85 Q130 60 100 58 Q70 60 56 85`}
            fill="url(#hairGrad)"
          />

          {/* Hair side strands */}
          <Path d="M56 88 Q48 100 52 120 Q54 100 62 92" fill="url(#hairGrad)" />
          <Path d="M144 88 Q152 100 148 120 Q146 100 138 92" fill="url(#hairGrad)" />

          {/* === EYES === */}
          {/* Eye whites */}
          <Ellipse cx="84" cy="100" rx="14" ry="11" fill="white" />
          <Ellipse cx="116" cy="100" rx="14" ry="11" fill="white" />

          {/* Irises */}
          <Circle cx="84" cy="101" r="8" fill={eyeColor} />
          <Circle cx="116" cy="101" r="8" fill={eyeColor} />

          {/* Pupils */}
          <Circle cx="85" cy="102" r="4.5" fill="#1A1A2E" />
          <Circle cx="117" cy="102" r="4.5" fill="#1A1A2E" />

          {/* Eye shine */}
          <Circle cx="87" cy="99" r="2" fill="white" opacity="0.9" />
          <Circle cx="119" cy="99" r="2" fill="white" opacity="0.9" />

          {/* Eyelids (blink) */}
          <Animated.View style={{ opacity: blinkAnim }}>
            <Ellipse cx="84" cy="96" rx="14" ry={7} fill={skinColor} opacity={blinkAnim as unknown as number} />
            <Ellipse cx="116" cy="96" rx="14" ry={7} fill={skinColor} opacity={blinkAnim as unknown as number} />
          </Animated.View>

          {/* Eyebrows */}
          <Path d="M72 87 Q84 82 96 86" stroke={hairColor} strokeWidth="3" strokeLinecap="round" fill="none" />
          <Path d="M104 86 Q116 82 128 87" stroke={hairColor} strokeWidth="3" strokeLinecap="round" fill="none" />

          {/* Nose */}
          <Path d="M97 108 Q95 118 100 122 Q105 118 103 108" stroke={darkenColor(skinColor, 20)} strokeWidth="1.5" fill="none" strokeLinecap="round" />

          {/* Cheeks */}
          <Ellipse cx="75" cy="115" rx="12" ry="7" fill="#FFB3B3" opacity="0.3" />
          <Ellipse cx="125" cy="115" rx="12" ry="7" fill="#FFB3B3" opacity="0.3" />

          {/* === MOUTH with lip-sync === */}
          <AnimatedMouth
            isSpeaking={isSpeaking}
            lipSyncAnim={lipSyncAnim}
            skinColor={skinColor}
          />

          {/* Ears */}
          <Ellipse cx="56" cy="102" rx="8" ry="12" fill="url(#skinGrad)" />
          <Ellipse cx="144" cy="102" rx="8" ry="12" fill="url(#skinGrad)" />
          <Ellipse cx="56" cy="102" rx="5" ry="8" fill={darkenColor(skinColor, 10)} />
          <Ellipse cx="144" cy="102" rx="5" ry="8" fill={darkenColor(skinColor, 10)} />

          {/* Thinking indicator */}
          {isThinking && (
            <G>
              <Circle cx="150" cy="65" r="8" fill="#3498DB" opacity="0.8" />
              <Circle cx="162" cy="55" r="6" fill="#3498DB" opacity="0.6" />
              <Circle cx="172" cy="46" r="4" fill="#3498DB" opacity="0.4" />
            </G>
          )}

          {/* Listening indicator */}
          {isListening && (
            <G>
              <Circle cx="50" cy="70" r="5" fill="#27AE60" opacity="0.6" />
              <Circle cx="42" cy="63" r="7" fill="none" stroke="#27AE60" strokeWidth="2" opacity="0.5" />
              <Circle cx="42" cy="63" r="11" fill="none" stroke="#27AE60" strokeWidth="1.5" opacity="0.3" />
            </G>
          )}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

interface AnimatedMouthProps {
  isSpeaking: boolean;
  lipSyncAnim: Animated.Value;
  skinColor: string;
}

function AnimatedMouth({ isSpeaking, lipSyncAnim, skinColor }: AnimatedMouthProps) {
  const mouthOpen = lipSyncAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 14],
  });

  if (!isSpeaking) {
    return (
      <Path
        d="M88 132 Q100 140 112 132"
        stroke="#C0392B"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
    );
  }

  return (
    <>
      {/* Upper lip */}
      <Path d="M88 128 Q94 125 100 126 Q106 125 112 128" stroke="#C0392B" strokeWidth="2" fill={lightenColor(skinColor, 5)} strokeLinecap="round" />
      {/* Mouth opening */}
      <Animated.View>
        <Ellipse cx="100" cy="133" rx="12" ry={mouthOpen as unknown as number} fill="#8B0000" />
      </Animated.View>
      {/* Teeth */}
      <Rect x="91" y="128" width="18" height="6" rx="3" fill="white" />
      {/* Lower lip */}
      <Path d="M88 138 Q100 146 112 138" stroke="#C0392B" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  );
}

function lightenColor(hex: string, amount: number): string {
  try {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, (num >> 16) + amount);
    const g = Math.min(255, ((num >> 8) & 0x00ff) + amount);
    const b = Math.min(255, (num & 0x0000ff) + amount);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  } catch {
    return hex;
  }
}

function darkenColor(hex: string, amount: number): string {
  return lightenColor(hex, -amount);
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
