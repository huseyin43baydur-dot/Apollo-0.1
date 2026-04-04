import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  Modal, TextInput, ActivityIndicator, Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/apiService';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { user, logout, updateUser } = useAuth();

  // Profile modal state
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password modal state
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  async function handleSaveProfile() {
    if (!profileName.trim() || profileName.trim().length < 2) {
      Alert.alert('Hata', 'İsim en az 2 karakter olmalıdır.');
      return;
    }
    setProfileLoading(true);
    try {
      await apiService.patch('/users/me', { name: profileName.trim() });
      updateUser({ name: profileName.trim() });
      setProfileModalVisible(false);
      Alert.alert('Başarılı', 'Profiliniz güncellendi.');
    } catch (err: any) {
      Alert.alert('Hata', err.message || 'Profil güncellenemedi.');
    } finally {
      setProfileLoading(false);
    }
  }

  async function handleChangePassword() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Hata', 'Tüm alanları doldurunuz.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Hata', 'Yeni şifreler eşleşmiyor.');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Hata', 'Yeni şifre en az 8 karakter olmalıdır.');
      return;
    }
    setPasswordLoading(true);
    try {
      await apiService.post('/users/me/change-password', { currentPassword, newPassword });
      setPasswordModalVisible(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Başarılı', 'Şifreniz değiştirildi.');
    } catch (err: any) {
      Alert.alert('Hata', err.message || 'Şifre değiştirilemedi.');
    } finally {
      setPasswordLoading(false);
    }
  }

  async function handleDataExport() {
    Alert.alert(
      'Verilerimi İndir',
      'GDPR kapsamında tüm verileriniz hazırlanacak. Devam etmek istiyor musunuz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'İndir',
          onPress: async () => {
            try {
              const data = await apiService.get('/compliance/gdpr/export');
              Alert.alert(
                'Veriler Hazır',
                `Toplam ${data.conversations?.length || 0} konuşma ve ${data.legalAgreements?.length || 0} sözleşme kaydınız mevcut.\n\nDışa aktarma tarihi: ${new Date(data.exportedAt).toLocaleString('tr-TR')}`,
              );
            } catch (err: any) {
              Alert.alert('Hata', err.message || 'Veriler alınamadı.');
            }
          },
        },
      ]
    );
  }

  async function handleDataDelete() {
    Alert.alert(
      'Verilerimi Sil',
      'Silme talebiniz alındı mesajı iletilecek ve 30 gün içinde işlenecek. Devam etmek istiyor musunuz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Talep Gönder',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.post('/users/me/delete-request', { reason: 'Kullanıcı talebi' });
              Alert.alert('Talep Alındı', 'Veri silme talebiniz alındı. 30 gün içinde işlenecektir.');
            } catch (err: any) {
              Alert.alert('Hata', err.message || 'Talep gönderilemedi.');
            }
          },
        },
      ]
    );
  }

  function openProfileModal() {
    setProfileName(user?.name || '');
    setProfileModalVisible(true);
  }

  function openPasswordModal() {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordModalVisible(true);
  }

  const sections = [
    {
      title: 'Hesap',
      items: [
        { icon: '👤', label: 'Profil', onPress: openProfileModal },
        { icon: '🔑', label: 'Şifre Değiştir', onPress: openPasswordModal },
        { icon: '🔐', label: '2FA Doğrulama', onPress: () => navigation.navigate('TwoFactorSetup'), badge: user?.twoFactorEnabled ? '✓ Aktif' : 'Kapalı' },
      ],
    },
    {
      title: 'Tercihler',
      items: [
        { icon: '🌍', label: 'Dil Ayarları', onPress: () => navigation.navigate('Language') },
        { icon: '🎭', label: 'Avatar', onPress: () => navigation.navigate('Avatar') },
        { icon: '🔔', label: 'Bildirimler', onPress: () => Linking.openSettings() },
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

  return (
    <View style={styles.container}>
      {/* Profile Edit Modal */}
      <Modal
        visible={profileModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Profili Düzenle</Text>
            <Text style={styles.modalLabel}>Ad Soyad</Text>
            <TextInput
              style={styles.modalInput}
              value={profileName}
              onChangeText={setProfileName}
              placeholder="Adınızı girin"
              placeholderTextColor="#7F8C8D"
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setProfileModalVisible(false)}
                disabled={profileLoading}
              >
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, profileLoading && styles.buttonDisabled]}
                onPress={handleSaveProfile}
                disabled={profileLoading}
              >
                {profileLoading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text style={styles.modalConfirmText}>Kaydet</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Password Change Modal */}
      <Modal
        visible={passwordModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Şifre Değiştir</Text>
            <Text style={styles.modalLabel}>Mevcut Şifre</Text>
            <TextInput
              style={styles.modalInput}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Mevcut şifrenizi girin"
              placeholderTextColor="#7F8C8D"
              secureTextEntry
              autoFocus
            />
            <Text style={styles.modalLabel}>Yeni Şifre</Text>
            <TextInput
              style={styles.modalInput}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Yeni şifrenizi girin (en az 8 karakter)"
              placeholderTextColor="#7F8C8D"
              secureTextEntry
            />
            <Text style={styles.modalLabel}>Yeni Şifre (Tekrar)</Text>
            <TextInput
              style={styles.modalInput}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Yeni şifrenizi tekrar girin"
              placeholderTextColor="#7F8C8D"
              secureTextEntry
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setPasswordModalVisible(false)}
                disabled={passwordLoading}
              >
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, passwordLoading && styles.buttonDisabled]}
                onPress={handleChangePassword}
                disabled={passwordLoading}
              >
                {passwordLoading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text style={styles.modalConfirmText}>Değiştir</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  // Modal styles
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#1C2340', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: 'white', marginBottom: 20 },
  modalLabel: { fontSize: 13, color: '#7F8C8D', marginBottom: 6, marginTop: 12 },
  modalInput: {
    backgroundColor: '#0A0E21', borderRadius: 10, padding: 14,
    color: 'white', fontSize: 15, borderWidth: 1, borderColor: '#2C3E66',
  },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 24 },
  modalCancel: {
    flex: 1, backgroundColor: '#0A0E21', borderRadius: 10,
    paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2C3E66',
  },
  modalCancelText: { color: '#7F8C8D', fontSize: 15 },
  modalConfirm: {
    flex: 1, backgroundColor: '#3498DB', borderRadius: 10,
    paddingVertical: 14, alignItems: 'center',
  },
  modalConfirmText: { color: 'white', fontSize: 15, fontWeight: '600' },
  buttonDisabled: { opacity: 0.5 },
});
