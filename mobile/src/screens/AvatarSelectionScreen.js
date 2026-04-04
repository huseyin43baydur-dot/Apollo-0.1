import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import ApiService from '../services/apiService';

const AVATARS = [
  { id: 'robot_blue', emoji: '🤖', name: 'Mavi Robot', color: '#4a90d9' },
  { id: 'robot_red', emoji: '🦾', name: 'Kırmızı Robot', color: '#e94560' },
  { id: 'alien', emoji: '👽', name: 'Uzaylı', color: '#50fa7b' },
  { id: 'wizard', emoji: '🧙', name: 'Büyücü', color: '#bd93f9' },
  { id: 'astronaut', emoji: '👨‍🚀', name: 'Astronot', color: '#8be9fd' },
  { id: 'ninja', emoji: '🥷', name: 'Ninja', color: '#ff79c6' },
  { id: 'superhero', emoji: '🦸', name: 'Süper Kahraman', color: '#ffb86c' },
  { id: 'scientist', emoji: '👨‍🔬', name: 'Bilim İnsanı', color: '#f1fa8c' },
];

const AvatarSelectionScreen = ({ navigation }) => {
  const { avatar, updateAvatar, user } = useAppContext();

  const handleAvatarSelect = async (selectedAvatar) => {
    try {
      await updateAvatar(selectedAvatar);
      if (user) {
        await ApiService.updateAvatar({ avatar: selectedAvatar });
      }
      Alert.alert('Başarılı', `${selectedAvatar.name} seçildi!`, [
        {
          text: 'Tamam',
          onPress: () => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            }
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Hata', 'Avatar kaydedilemedi.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Avatar Seçin</Text>
      <Text style={styles.subtitle}>
        Apollo'nun görünümünü kişiselleştirin
      </Text>

      {avatar && (
        <View style={styles.currentAvatar}>
          <Text style={styles.currentAvatarEmoji}>{avatar.emoji}</Text>
          <Text style={styles.currentAvatarLabel}>
            Mevcut: {avatar.name}
          </Text>
        </View>
      )}

      <View style={styles.grid}>
        {AVATARS.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.avatarCard,
              avatar?.id === item.id && styles.selectedCard,
              { borderColor: item.color },
            ]}
            onPress={() => handleAvatarSelect(item)}
          >
            <Text style={styles.avatarEmoji}>{item.emoji}</Text>
            <Text style={[styles.avatarName, { color: item.color }]}>
              {item.name}
            </Text>
            {avatar?.id === item.id && (
              <View style={[styles.selectedBadge, { backgroundColor: item.color }]}>
                <Text style={styles.selectedBadgeText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
  },
  currentAvatar: {
    alignItems: 'center',
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  currentAvatarEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  currentAvatarLabel: {
    color: '#888',
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  avatarCard: {
    width: '47%',
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#16213e',
    position: 'relative',
  },
  selectedCard: {
    backgroundColor: '#0f3460',
  },
  avatarEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  avatarName: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default AvatarSelectionScreen;
