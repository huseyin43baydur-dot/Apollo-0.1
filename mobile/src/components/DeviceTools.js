import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

const DeviceTools = ({ onClose, onAction }) => {
  const handleCamera = async () => {
    const result = await launchCamera({
      mediaType: 'photo',
      quality: 0.8,
      saveToPhotos: false,
    });

    if (result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      onAction(`[Fotoğraf: ${asset.fileName || 'kamera_fotografi.jpg'}]`);
    }
    onClose();
  };

  const handleGallery = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 1,
    });

    if (result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      onAction(`[Galeri Fotoğrafı: ${asset.fileName || 'galeri_fotografi.jpg'}]`);
    }
    onClose();
  };

  const handleContacts = () => {
    Alert.alert(
      'Kişiler',
      'Kişi listesine erişmek için izin gereklidir.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'İzin Ver',
          onPress: () => {
            onAction('[Kişiler erişimi istendi]');
            onClose();
          },
        },
      ]
    );
  };

  const handleCalendar = () => {
    Alert.alert(
      'Takvim',
      'Takvime erişmek için izin gereklidir.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'İzin Ver',
          onPress: () => {
            const today = new Date().toLocaleDateString('tr-TR');
            onAction(`[Takvim: ${today} tarihli etkinlikler]`);
            onClose();
          },
        },
      ]
    );
  };

  const tools = [
    { icon: '📷', label: 'Kamera', onPress: handleCamera },
    { icon: '🖼️', label: 'Galeri', onPress: handleGallery },
    { icon: '👥', label: 'Kişiler', onPress: handleContacts },
    { icon: '📅', label: 'Takvim', onPress: handleCalendar },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Araçlar</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.toolsScroll}>
        {tools.map((tool) => (
          <TouchableOpacity
            key={tool.label}
            style={styles.toolButton}
            onPress={tool.onPress}
          >
            <Text style={styles.toolIcon}>{tool.icon}</Text>
            <Text style={styles.toolLabel}>{tool.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#16213e',
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
    paddingBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  title: {
    color: '#888',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    color: '#888',
    fontSize: 16,
  },
  toolsScroll: {
    paddingHorizontal: 12,
  },
  toolButton: {
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 4,
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    minWidth: 70,
  },
  toolIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  toolLabel: {
    color: '#ccc',
    fontSize: 11,
    textAlign: 'center',
  },
});

export default DeviceTools;
