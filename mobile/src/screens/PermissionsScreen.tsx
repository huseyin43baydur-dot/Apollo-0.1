import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

interface Permission {
  id: string;
  icon: string;
  title: string;
  description: string;
  required: boolean;
  granted: boolean;
}

export default function PermissionsScreen() {
  const navigation = useNavigation<any>();
  const [permissions, setPermissions] = useState<Permission[]>([
    { id: 'camera', icon: '📷', title: 'Kamera', description: 'Avatar yüz takibi ve kullanıcı izleme için gereklidir.', required: true, granted: false },
    { id: 'microphone', icon: '🎤', title: 'Mikrofon', description: 'Sesli komutlar ve konuşma girişi için gereklidir.', required: true, granted: false },
    { id: 'contacts', icon: '👥', title: 'Kişiler', description: 'İletişim yardımı ve kişi yönetimi için.', required: false, granted: false },
    { id: 'calendar', icon: '📅', title: 'Takvim', description: 'Program ve randevu yönetimi için.', required: false, granted: false },
    { id: 'gallery', icon: '🖼️', title: 'Galeri', description: 'Profil fotoğrafı ve medya paylaşımı için.', required: false, granted: false },
    { id: 'files', icon: '📁', title: 'Dosyalar', description: 'Dosya yönetimi ve paylaşımı için.', required: false, granted: false },
    { id: 'notifications', icon: '🔔', title: 'Bildirimler', description: 'Hatırlatıcılar ve önemli bildirimler için.', required: false, granted: false },
  ]);

  function togglePermission(id: string) {
    setPermissions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, granted: !p.granted } : p))
    );
  }

  function grantAll() {
    setPermissions((prev) => prev.map((p) => ({ ...p, granted: true })));
  }

  function handleContinue() {
    const requiredNotGranted = permissions.filter((p) => p.required && !p.granted);
    if (requiredNotGranted.length > 0) {
      Alert.alert(
        'Zorunlu İzinler',
        `Devam etmek için şu izinler gereklidir:\n${requiredNotGranted.map((p) => p.title).join('\n')}`,
        [{ text: 'Tamam' }]
      );
      return;
    }
    navigation.navigate('Main');
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerIcon}>🔑</Text>
        <Text style={styles.title}>İzinler</Text>
        <Text style={styles.subtitle}>
          Apollo'nun özelliklerini kullanabilmesi için aşağıdaki izinleri ayarlayın.
        </Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {permissions.map((perm) => (
          <TouchableOpacity
            key={perm.id}
            style={[styles.permissionCard, perm.granted && styles.grantedCard]}
            onPress={() => togglePermission(perm.id)}
            activeOpacity={0.7}
          >
            <View style={styles.permLeft}>
              <Text style={styles.permIcon}>{perm.icon}</Text>
              <View style={styles.permInfo}>
                <View style={styles.permTitleRow}>
                  <Text style={styles.permTitle}>{perm.title}</Text>
                  {perm.required && <Text style={styles.requiredBadge}>Zorunlu</Text>}
                </View>
                <Text style={styles.permDesc}>{perm.description}</Text>
              </View>
            </View>
            <View style={[styles.toggle, perm.granted && styles.toggleOn]}>
              <View style={[styles.toggleThumb, perm.granted && styles.toggleThumbOn]} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.grantAllButton} onPress={grantAll}>
          <Text style={styles.grantAllText}>Tüm İzinleri Ver</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueText}>Devam Et →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  header: { padding: 24, paddingTop: 60, alignItems: 'center' },
  headerIcon: { fontSize: 50, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: 'bold', color: 'white', marginBottom: 8 },
  subtitle: { fontSize: 13, color: '#7F8C8D', textAlign: 'center', lineHeight: 20 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, gap: 10 },
  permissionCard: {
    backgroundColor: '#1C2340',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#2C3E66',
  },
  grantedCard: { borderColor: '#27AE60' },
  permLeft: { flexDirection: 'row', flex: 1, gap: 12, alignItems: 'center' },
  permIcon: { fontSize: 28 },
  permInfo: { flex: 1 },
  permTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  permTitle: { fontSize: 15, fontWeight: '600', color: 'white' },
  requiredBadge: { fontSize: 10, color: '#E74C3C', backgroundColor: '#2C1528', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  permDesc: { fontSize: 12, color: '#7F8C8D', lineHeight: 17 },
  toggle: { width: 44, height: 24, borderRadius: 12, backgroundColor: '#2C3E66', justifyContent: 'center', paddingHorizontal: 3 },
  toggleOn: { backgroundColor: '#27AE60' },
  toggleThumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: 'white' },
  toggleThumbOn: { alignSelf: 'flex-end' },
  footer: { padding: 20, gap: 12 },
  grantAllButton: { backgroundColor: '#1C2340', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#3498DB' },
  grantAllText: { color: '#3498DB', fontSize: 15, fontWeight: '600' },
  continueButton: { backgroundColor: '#3498DB', borderRadius: 12, padding: 16, alignItems: 'center' },
  continueText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});
