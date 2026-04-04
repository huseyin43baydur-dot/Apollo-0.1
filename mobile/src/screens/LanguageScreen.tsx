import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SUPPORTED_LANGUAGES } from '../i18n';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/apiService';

export default function LanguageScreen() {
  const navigation = useNavigation<any>();
  const { language, changeLanguage } = useLanguage();
  const { user, updateUser } = useAuth();

  const languages = Object.entries(SUPPORTED_LANGUAGES).map(([code, info]) => ({
    code,
    ...info,
  }));

  async function handleLanguageSelect(code: string) {
    await changeLanguage(code);

    // Update server-side preference
    try {
      await apiService.patch('/users/me', { preferredLanguage: code });
      updateUser({ preferredLanguage: code });
    } catch (_e) {}

    navigation.goBack();
  }

  function renderLanguageItem({ item }: { item: typeof languages[0] }) {
    const isSelected = item.code === language;

    return (
      <TouchableOpacity
        style={[styles.languageItem, isSelected && styles.languageItemSelected]}
        onPress={() => handleLanguageSelect(item.code)}
        activeOpacity={0.7}
      >
        <Text style={styles.flag}>{item.flag}</Text>
        <View style={styles.langInfo}>
          <Text style={styles.nativeName}>{item.nativeName}</Text>
          <Text style={styles.englishName}>{item.name}</Text>
        </View>
        <View style={styles.langRight}>
          {item.rtl && <Text style={styles.rtlBadge}>RTL</Text>}
          {isSelected && <Text style={styles.checkmark}>✓</Text>}
          {!isSelected && <Text style={styles.code}>{item.code.toUpperCase()}</Text>}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Dil Seçimi</Text>
        <Text style={styles.subtitle}>{languages.length} dil desteklenmektedir</Text>
      </View>

      <FlatList
        data={languages}
        renderItem={renderLanguageItem}
        keyExtractor={(item) => item.code}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  header: {
    padding: 20,
    paddingTop: 55,
    borderBottomWidth: 1,
    borderBottomColor: '#1C2340',
  },
  backButton: { marginBottom: 10 },
  backText: { color: '#3498DB', fontSize: 16 },
  title: { fontSize: 22, fontWeight: 'bold', color: 'white', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#7F8C8D' },
  list: { padding: 16 },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2340',
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  languageItemSelected: {
    backgroundColor: '#1A3050',
    borderWidth: 1,
    borderColor: '#3498DB',
  },
  flag: { fontSize: 32 },
  langInfo: { flex: 1 },
  nativeName: { fontSize: 16, fontWeight: '600', color: 'white' },
  englishName: { fontSize: 12, color: '#7F8C8D', marginTop: 2 },
  langRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rtlBadge: {
    fontSize: 10,
    color: '#F39C12',
    backgroundColor: '#2C2010',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  checkmark: { fontSize: 20, color: '#27AE60', fontWeight: 'bold' },
  code: { fontSize: 12, color: '#7F8C8D', fontWeight: '600' },
  separator: { height: 8 },
});
