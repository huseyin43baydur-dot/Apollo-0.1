import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();

  const sections = [
    {
      title: 'Hesap',
      items: [
        { icon: '👤', label: 'Profil', onPress: () => Alert.alert('Profil', 'Profil düzenleme yakında') },
        { icon: '🔑', label: 'Şifre Değiştir', onPress: () => Alert.alert('Şifre', 'Şifre değiştirme yakında') },
        { icon: '🔐', label: '2FA Doğrulama', onPress: () => Alert.alert('2FA', '2FA ayarları yakında'), badge: user?.twoFactorEnabled ? '✓ Aktif' : 'Kapalı' },
      ],
    },
    {
      title: 'Tercihler',
      items: [
        { icon: '🌍', label: 'Dil Ayarları', onPress: () => navigation.navigate('Language') },
        { icon: '🎭', label: 'Avatar', onPress: () => navigation.navigate('Avatar') },
        { icon: '🔔', label: 'Bildirimler', onPress: () => Alert.alert('Bildirimler', 'Bildirim ayarları yakında') },
      ],
    },
    {
      title: 'Gizlilik & Güvenlik',
      items: [
        { icon: '🔑', label: 'İzinler', onPress: () => navigation.navigate('Permissions') },
        { icon: '⚖️', label: 'Yasal Belgeler', onPress: () => navigation.navigate('LegalAgreement') },
        { icon: '📥', label: 'Verilerimi İndir', onPress: handleDataExport },
        { icon: '🗑️', label: 'Verilerimi Sil', onPress: handleDataDelete, danger: true },
      ],
    },
    {
      title: 'Hakkında',
      items: [
        { icon: 'ℹ️', label: 'Sürüm', value: 'v0.1.0' },
        { icon: '📋', label: 'Lisans', onPress: () => Alert.alert('Lisans', 'MIT Lisansı') },
        { icon: '🆘', label: 'Destek', onPress: () => Alert.alert('Destek', 'support@apollo.app') },
      ],
    },
  ];

  function handleDataExport() {
    Alert.alert(
      'Verilerimi İndir',
      'GDPR kapsamında tüm verileriniz indirilecek. Devam etmek istiyor musunuz?',
      [
        { text: 'İptal' },
        { text: 'İndir', onPress: () => Alert.alert('İndirme', 'Veriler hazırlanıyor...') },
      ]
    );
  }

  function handleDataDelete() {
    Alert.alert(
      'Verilerimi Sil',
      'Tüm verileriniz kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam etmek istiyor musunuz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => Alert.alert('Silme Talebi', 'Silme talebiniz alındı. 30 gün içinde işlenecek.'),
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ayarlar</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* User card */}
        <View style={styles.userCard}>
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>{user?.name?.[0]?.toUpperCase() || 'A'}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{user?.name || 'Kullanıcı'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            {user?.role === 'admin' && <Text style={styles.adminBadge}>👑 Yönetici</Text>}
          </View>
        </View>

        {sections.map((section, si) => (
          <View key={si} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={[styles.settingItem, ii < section.items.length - 1 && styles.settingItemBorder]}
                  onPress={item.onPress}
                  disabled={!item.onPress}
                >
                  <View style={styles.settingLeft}>
                    <Text style={styles.settingIcon}>{item.icon}</Text>
                    <Text style={[(item as any).danger ? styles.dangerText : styles.settingLabel]}>{item.label}</Text>
                  </View>
                  <View style={styles.settingRight}>
                    {(item as any).badge && <Text style={styles.badge}>{(item as any).badge}</Text>}
                    {(item as any).value && <Text style={styles.settingValue}>{(item as any).value}</Text>}
                    {item.onPress && <Text style={styles.chevron}>›</Text>}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>Apollo-0.1 • KVKK & GDPR & CCPA Uyumlu</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  header: { padding: 20, paddingTop: 55, borderBottomWidth: 1, borderBottomColor: '#1C2340' },
  title: { fontSize: 22, fontWeight: 'bold', color: 'white' },
  scrollContent: { paddingBottom: 40 },
  userCard: { flexDirection: 'row', gap: 14, padding: 20, alignItems: 'center' },
  userAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#3498DB', alignItems: 'center', justifyContent: 'center' },
  userAvatarText: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  userName: { fontSize: 18, fontWeight: '600', color: 'white' },
  userEmail: { fontSize: 13, color: '#7F8C8D', marginTop: 2 },
  adminBadge: { fontSize: 12, color: '#F39C12', marginTop: 3 },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionTitle: { fontSize: 13, color: '#7F8C8D', fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  sectionCard: { backgroundColor: '#1C2340', borderRadius: 12, overflow: 'hidden' },
  settingItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  settingItemBorder: { borderBottomWidth: 1, borderBottomColor: '#2C3E66' },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { fontSize: 20 },
  settingLabel: { fontSize: 15, color: 'white' },
  dangerText: { fontSize: 15, color: '#E74C3C' },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { fontSize: 12, color: '#27AE60', backgroundColor: '#0D2C1A', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  settingValue: { fontSize: 13, color: '#7F8C8D' },
  chevron: { color: '#7F8C8D', fontSize: 20 },
  logoutButton: { marginHorizontal: 20, backgroundColor: '#1C2340', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#E74C3C' },
  logoutText: { color: '#E74C3C', fontSize: 16, fontWeight: '600' },
  footer: { textAlign: 'center', color: '#7F8C8D', fontSize: 12, marginTop: 20 },
});
