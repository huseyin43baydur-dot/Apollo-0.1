import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import AvatarComponent from '../components/Avatar/AvatarComponent';
import { useAvatar } from '../contexts/AvatarContext';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();
  const { setAnimation, setSpeaking, setListening } = useAvatar();

  const greeting = getGreeting();

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 6) return 'İyi Geceler';
    if (hour < 12) return 'Günaydın';
    if (hour < 18) return 'İyi Öğleden Sonralar';
    return 'İyi Akşamlar';
  }

  const quickActions = [
    { icon: '💬', label: 'Sohbet Et', action: () => navigation.navigate('Chat'), color: '#3498DB' },
    { icon: '🎭', label: 'Avatar', action: () => navigation.navigate('Avatar'), color: '#9B59B6' },
    { icon: '🌍', label: 'Dil Seç', action: () => navigation.navigate('Language'), color: '#27AE60' },
    { icon: '⚙️', label: 'Ayarlar', action: () => navigation.navigate('Settings'), color: '#E67E22' },
    ...(user?.role === 'admin' ? [{ icon: '🛡️', label: 'Yönetici', action: () => navigation.navigate('Admin'), color: '#E74C3C' }] : []),
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'Kullanıcı'} 👋</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Çıkış</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Avatar preview */}
        <View style={styles.avatarSection}>
          <AvatarComponent width={180} height={300} showFullBody />
          <Text style={styles.avatarLabel}>Apollo Asistanınız</Text>
          <Text style={styles.avatarSubLabel}>Claude AI ile Güçlendirilmiş</Text>
        </View>

        {/* Status cards */}
        <View style={styles.statusRow}>
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>🤖</Text>
            <Text style={styles.statusLabel}>Durum</Text>
            <Text style={styles.statusValue}>Aktif</Text>
          </View>
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>🌍</Text>
            <Text style={styles.statusLabel}>Dil</Text>
            <Text style={styles.statusValue}>{user?.preferredLanguage?.toUpperCase() || 'TR'}</Text>
          </View>
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>🔒</Text>
            <Text style={styles.statusLabel}>Güvenlik</Text>
            <Text style={styles.statusValue}>{user?.twoFactorEnabled ? '2FA' : 'Temel'}</Text>
          </View>
        </View>

        {/* Quick actions */}
        <Text style={styles.sectionTitle}>Hızlı Erişim</Text>
        <View style={styles.quickActions}>
          {quickActions.map((action, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.quickAction, { borderColor: action.color }]}
              onPress={action.action}
            >
              <Text style={styles.quickActionIcon}>{action.icon}</Text>
              <Text style={styles.quickActionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Feature highlights */}
        <Text style={styles.sectionTitle}>Özellikler</Text>
        <View style={styles.features}>
          {[
            { icon: '🎭', title: 'Lip-Sync Avatar', desc: 'Konuşurken dudak hareketleri' },
            { icon: '👁️', title: 'Yüz Takibi', desc: 'Avatar sizi izler ve tepki verir' },
            { icon: '🧠', title: 'Öğrenen AI', desc: 'Her etkileşimde gelişir' },
            { icon: '🔐', title: 'Şifreli Sohbet', description: 'Uçtan uca şifreleme' },
          ].map((f, i) => (
            <View key={i} style={styles.featureCard}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <View>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc}>{f.desc || (f as any).description}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 55,
    backgroundColor: '#0A0E21',
  },
  greeting: { fontSize: 14, color: '#7F8C8D' },
  userName: { fontSize: 22, fontWeight: 'bold', color: 'white' },
  logoutButton: { padding: 8, backgroundColor: '#1C2340', borderRadius: 8 },
  logoutText: { color: '#E74C3C', fontSize: 13 },
  scrollContent: { paddingBottom: 40 },
  avatarSection: { alignItems: 'center', paddingVertical: 20 },
  avatarLabel: { fontSize: 18, fontWeight: '600', color: 'white', marginTop: 10 },
  avatarSubLabel: { fontSize: 12, color: '#3498DB', marginTop: 4 },
  statusRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
  statusCard: { flex: 1, backgroundColor: '#1C2340', borderRadius: 12, padding: 14, alignItems: 'center', gap: 4 },
  statusIcon: { fontSize: 22 },
  statusLabel: { fontSize: 11, color: '#7F8C8D' },
  statusValue: { fontSize: 13, fontWeight: '600', color: 'white' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: 'white', paddingHorizontal: 20, marginBottom: 12 },
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 10, marginBottom: 24 },
  quickAction: { width: '47%', backgroundColor: '#1C2340', borderRadius: 12, padding: 16, alignItems: 'center', gap: 8, borderWidth: 1 },
  quickActionIcon: { fontSize: 30 },
  quickActionLabel: { fontSize: 14, color: 'white', fontWeight: '500' },
  features: { paddingHorizontal: 20, gap: 10 },
  featureCard: { backgroundColor: '#1C2340', borderRadius: 12, padding: 14, flexDirection: 'row', gap: 14, alignItems: 'center' },
  featureIcon: { fontSize: 28 },
  featureTitle: { fontSize: 14, fontWeight: '600', color: 'white', marginBottom: 3 },
  featureDesc: { fontSize: 12, color: '#7F8C8D' },
});
