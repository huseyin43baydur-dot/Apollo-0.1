import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { useAppContext } from '../context/AppContext';

const SettingsScreen = ({ navigation }) => {
  const { user, avatar, age, logout } = useAppContext();

  const handleLogout = () => {
    Alert.alert(
      'Çıkış Yap',
      'Çıkış yapmak istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Çıkış Yap', style: 'destructive', onPress: logout },
      ]
    );
  };

  const getAgeGroup = () => {
    if (!age) return 'Belirtilmedi';
    if (age < 13) return `${age} (Çocuk)`;
    if (age < 18) return `${age} (Genç)`;
    if (age < 60) return `${age} (Yetişkin)`;
    return `${age} (Yaşlı Dostu)`;
  };

  const SettingRow = ({ icon, label, value, onPress }) => (
    <TouchableOpacity style={styles.settingRow} onPress={onPress}>
      <Text style={styles.settingIcon}>{icon}</Text>
      <View style={styles.settingContent}>
        <Text style={styles.settingLabel}>{label}</Text>
        {value && <Text style={styles.settingValue}>{value}</Text>}
      </View>
      {onPress && <Text style={styles.arrow}>›</Text>}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Profile Section */}
      <View style={styles.section}>
        <View style={styles.profileCard}>
          <Text style={styles.profileAvatar}>{avatar?.emoji || '👤'}</Text>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'Kullanıcı'}</Text>
            <Text style={styles.profileEmail}>{user?.email || ''}</Text>
          </View>
        </View>
      </View>

      {/* Avatar Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Avatar</Text>
        <SettingRow
          icon={avatar?.emoji || '🤖'}
          label="Avatar Seç"
          value={avatar?.name || 'Seçilmedi'}
          onPress={() => navigation.navigate('Avatar')}
        />
      </View>

      {/* Age Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Yaş Ayarları</Text>
        <SettingRow
          icon="🎂"
          label="Yaş"
          value={getAgeGroup()}
          onPress={() => navigation.navigate('AgeInput')}
        />
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Uygulama</Text>
        <SettingRow icon="ℹ️" label="Versiyon" value="0.1.0" />
        <SettingRow icon="📜" label="Hakkında" value="Apollo Yapay Zeka Asistanı" />
      </View>

      {/* Logout */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  section: {
    marginBottom: 8,
    backgroundColor: '#16213e',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#0f3460',
  },
  sectionTitle: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    padding: 12,
    paddingBottom: 6,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  profileAvatar: {
    fontSize: 48,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 13,
    color: '#888',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
  },
  settingIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 28,
    textAlign: 'center',
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    color: '#fff',
  },
  settingValue: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  arrow: {
    fontSize: 20,
    color: '#888',
  },
  logoutButton: {
    margin: 16,
    backgroundColor: '#e94560',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SettingsScreen;
