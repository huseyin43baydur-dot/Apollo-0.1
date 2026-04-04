import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import ApiService from '../services/apiService';

const AgeInputScreen = ({ navigation }) => {
  const [age, setAge] = useState('');
  const { updateAge, user } = useAppContext();

  const handleAgeSubmit = async () => {
    const ageNumber = parseInt(age, 10);

    if (!age || isNaN(ageNumber)) {
      Alert.alert('Hata', 'Lütfen geçerli bir yaş giriniz.');
      return;
    }

    if (ageNumber < 4 || ageNumber > 120) {
      Alert.alert('Hata', 'Lütfen 4 ile 120 arasında bir yaş giriniz.');
      return;
    }

    try {
      await updateAge(ageNumber);
      if (user) {
        await ApiService.updateAge({ age: ageNumber });
      }

      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate('AvatarSelection');
      }
    } catch (error) {
      Alert.alert('Hata', 'Yaş kaydedilemedi. Lütfen tekrar deneyin.');
    }
  };

  const getAgeGroupLabel = () => {
    const ageNum = parseInt(age, 10);
    if (!ageNum || isNaN(ageNum)) return '';
    if (ageNum < 13) return '👶 Çocuk modu aktif olacak';
    if (ageNum < 18) return '🧒 Genç modu aktif olacak';
    if (ageNum < 60) return '🧑 Yetişkin modu aktif olacak';
    return '👴 Yaşlı dostu mod aktif olacak';
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Yaşınızı Girin</Text>
        <Text style={styles.subtitle}>
          Apollo, yaşınıza göre size özel içerik ve yanıtlar sunacaktır.
        </Text>

        <TextInput
          style={styles.ageInput}
          placeholder="Yaşınız"
          placeholderTextColor="#888"
          value={age}
          onChangeText={setAge}
          keyboardType="number-pad"
          maxLength={3}
          textAlign="center"
        />

        {age !== '' && (
          <Text style={styles.ageLabel}>{getAgeGroupLabel()}</Text>
        )}

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Yaş grupları:</Text>
          <Text style={styles.infoItem}>👶 4-12: Çocuk dostu içerik</Text>
          <Text style={styles.infoItem}>🧒 13-17: Genç içeriği</Text>
          <Text style={styles.infoItem}>🧑 18-59: Yetişkin içeriği</Text>
          <Text style={styles.infoItem}>👴 60+: Yaşlı dostu arayüz</Text>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleAgeSubmit}>
          <Text style={styles.buttonText}>Devam Et</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  ageInput: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 20,
    fontSize: 36,
    color: '#e94560',
    fontWeight: 'bold',
    width: 160,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e94560',
  },
  ageLabel: {
    color: '#e94560',
    fontSize: 16,
    marginBottom: 24,
    fontWeight: '500',
  },
  infoContainer: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    maxWidth: 400,
    marginBottom: 32,
  },
  infoTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoItem: {
    color: '#888',
    fontSize: 13,
    marginBottom: 4,
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#e94560',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AgeInputScreen;
