import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert,
} from 'react-native';
import { useAvatar } from '../contexts/AvatarContext';
import AvatarComponent from '../components/Avatar/AvatarComponent';

const AVATAR_TYPES = [
  { id: 'default', label: 'Varsayılan', icon: '🤖' },
  { id: 'professional', label: 'Profesyonel', icon: '👔' },
  { id: 'casual', label: 'Günlük', icon: '😊' },
  { id: 'futuristic', label: 'Fütüristik', icon: '🚀' },
  { id: 'anime', label: 'Anime', icon: '⚡' },
];

const COLORS = {
  skin: ['#FDDBB4', '#F5CBA7', '#D4A574', '#A0522D', '#4A2C0A'],
  hair: ['#2C3E50', '#5D4037', '#FFD54F', '#E91E63', '#1B5E20'],
  eye: ['#2980B9', '#27AE60', '#8E44AD', '#16A085', '#E67E22'],
  clothing: ['#3498DB', '#E74C3C', '#2ECC71', '#9B59B6', '#F39C12'],
};

export default function AvatarScreen() {
  const { settings, updateSettings, setSpeaking, setListening, setThinking, recordInteraction } = useAvatar();
  const [previewMode, setPreviewMode] = useState<'idle' | 'speaking' | 'listening' | 'thinking'>('idle');

  function setPreview(mode: typeof previewMode) {
    setPreviewMode(mode);
    setSpeaking(mode === 'speaking');
    setListening(mode === 'listening');
    setThinking(mode === 'thinking');
    recordInteraction('expression', { mode });
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Avatar Ayarları</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Avatar Preview */}
        <View style={styles.previewSection}>
          <AvatarComponent width={180} height={300} showFullBody />

          {/* Preview controls */}
          <View style={styles.previewControls}>
            {(['idle', 'speaking', 'listening', 'thinking'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[styles.previewBtn, previewMode === mode && styles.previewBtnActive]}
                onPress={() => setPreview(mode)}
              >
                <Text style={styles.previewBtnText}>
                  {mode === 'idle' ? '😐' : mode === 'speaking' ? '🗣️' : mode === 'listening' ? '👂' : '🤔'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Avatar Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Avatar Tipi</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
            {AVATAR_TYPES.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[styles.typeCard, settings.avatarType === type.id && styles.typeCardActive]}
                onPress={() => updateSettings({ avatarType: type.id as any })}
              >
                <Text style={styles.typeIcon}>{type.icon}</Text>
                <Text style={styles.typeLabel}>{type.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Color Customization */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cilt Rengi</Text>
          <View style={styles.colorRow}>
            {COLORS.skin.map((color) => (
              <TouchableOpacity
                key={color}
                style={[styles.colorSwatch, { backgroundColor: color }, settings.skinColor === color && styles.colorSwatchActive]}
                onPress={() => updateSettings({ skinColor: color })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saç Rengi</Text>
          <View style={styles.colorRow}>
            {COLORS.hair.map((color) => (
              <TouchableOpacity
                key={color}
                style={[styles.colorSwatch, { backgroundColor: color }, settings.hairColor === color && styles.colorSwatchActive]}
                onPress={() => updateSettings({ hairColor: color })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Göz Rengi</Text>
          <View style={styles.colorRow}>
            {COLORS.eye.map((color) => (
              <TouchableOpacity
                key={color}
                style={[styles.colorSwatch, { backgroundColor: color }, settings.eyeColor === color && styles.colorSwatchActive]}
                onPress={() => updateSettings({ eyeColor: color })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kıyafet Rengi</Text>
          <View style={styles.colorRow}>
            {COLORS.clothing.map((color) => (
              <TouchableOpacity
                key={color}
                style={[styles.colorSwatch, { backgroundColor: color }, settings.clothingColor === color && styles.colorSwatchActive]}
                onPress={() => updateSettings({ clothingColor: color })}
              />
            ))}
          </View>
        </View>

        {/* Toggle Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Özellikler</Text>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>🎙️ Dudak Senkronizasyonu</Text>
              <Text style={styles.toggleDesc}>Konuşurken dudak hareketleri</Text>
            </View>
            <Switch
              value={settings.lipSyncEnabled}
              onValueChange={(v) => updateSettings({ lipSyncEnabled: v })}
              trackColor={{ false: '#2C3E66', true: '#3498DB' }}
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>👁️ Yüz Takibi</Text>
              <Text style={styles.toggleDesc}>Avatar kullanıcıyı takip eder</Text>
            </View>
            <Switch
              value={settings.faceTrackingEnabled}
              onValueChange={(v) => updateSettings({ faceTrackingEnabled: v })}
              trackColor={{ false: '#2C3E66', true: '#3498DB' }}
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>🧠 Öğrenme Modu</Text>
              <Text style={styles.toggleDesc}>Etkileşime göre gelişir</Text>
            </View>
            <Switch
              value={settings.learningEnabled}
              onValueChange={(v) => updateSettings({ learningEnabled: v })}
              trackColor={{ false: '#2C3E66', true: '#3498DB' }}
            />
          </View>
        </View>

        {/* Animations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hareketler</Text>
          <View style={styles.animGrid}>
            {[
              { label: '👋 Selamlama', anim: 'greeting' },
              { label: '😊 Mutlu', anim: 'happy' },
              { label: '🤔 Düşünme', anim: 'thinking' },
              { label: '👍 Onay', anim: 'thumbs_up' },
            ].map((item) => (
              <TouchableOpacity
                key={item.anim}
                style={styles.animBtn}
                onPress={() => {
                  recordInteraction('gesture', { gesture: item.anim });
                  Alert.alert('Animasyon', `${item.label} animasyonu oynatıldı`);
                }}
              >
                <Text style={styles.animBtnText}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  header: { padding: 20, paddingTop: 55, borderBottomWidth: 1, borderBottomColor: '#1C2340' },
  title: { fontSize: 22, fontWeight: 'bold', color: 'white' },
  scrollContent: { paddingBottom: 40 },
  previewSection: { alignItems: 'center', paddingVertical: 20, backgroundColor: '#0D1226' },
  previewControls: { flexDirection: 'row', gap: 10, marginTop: 12 },
  previewBtn: { backgroundColor: '#1C2340', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#2C3E66' },
  previewBtnActive: { borderColor: '#3498DB', backgroundColor: '#1A3050' },
  previewBtnText: { fontSize: 20 },
  section: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#1C2340' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: 'white', marginBottom: 12 },
  typeScroll: { marginHorizontal: -4 },
  typeCard: {
    alignItems: 'center', padding: 12, marginHorizontal: 4, borderRadius: 12,
    backgroundColor: '#1C2340', minWidth: 80, borderWidth: 1, borderColor: '#2C3E66',
  },
  typeCardActive: { borderColor: '#3498DB', backgroundColor: '#1A3050' },
  typeIcon: { fontSize: 28, marginBottom: 6 },
  typeLabel: { fontSize: 11, color: 'white', textAlign: 'center' },
  colorRow: { flexDirection: 'row', gap: 12 },
  colorSwatch: { width: 40, height: 40, borderRadius: 20 },
  colorSwatchActive: { borderWidth: 3, borderColor: 'white' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  toggleInfo: { flex: 1 },
  toggleLabel: { fontSize: 15, color: 'white', fontWeight: '500' },
  toggleDesc: { fontSize: 12, color: '#7F8C8D', marginTop: 2 },
  animGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  animBtn: { backgroundColor: '#1C2340', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#2C3E66' },
  animBtnText: { color: 'white', fontSize: 13 },
});
