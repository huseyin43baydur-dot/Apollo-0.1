import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Alert, ActivityIndicator, Image, ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/apiService';

export default function TwoFactorSetupScreen() {
  const navigation = useNavigation<any>();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [setupStarted, setSetupStarted] = useState(false);

  const isEnabled = user?.twoFactorEnabled ?? false;

  async function handleStartSetup() {
    setLoading(true);
    try {
      const res = await apiService.post('/auth/2fa/setup');
      setQrCode(res.qrCode);
      setSecret(res.secret);
      setSetupStarted(true);
    } catch (err: any) {
      Alert.alert('Hata', err.message || '2FA kurulumu başlatılamadı');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify() {
    if (verificationCode.length !== 6) {
      Alert.alert('Hata', 'Lütfen 6 haneli kodu girin');
      return;
    }
    setLoading(true);
    try {
      await apiService.post('/auth/2fa/verify', { token: verificationCode });
      updateUser({ twoFactorEnabled: true });
      Alert.alert('Başarılı', '2FA etkinleştirildi! Hesabınız artık daha güvenli.', [
        { text: 'Tamam', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Hata', err.message || 'Kod doğrulanamadı. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDisable() {
    Alert.alert(
      '2FA Devre Dışı Bırak',
      '2FA\'yı devre dışı bırakırsanız hesabınız daha az güvenli olur. Devam etmek istiyor musunuz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Devre Dışı Bırak',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await apiService.post('/auth/2fa/disable');
              updateUser({ twoFactorEnabled: false });
              Alert.alert('Tamam', '2FA devre dışı bırakıldı.', [
                { text: 'Tamam', onPress: () => navigation.goBack() },
              ]);
            } catch (err: any) {
              Alert.alert('Hata', err.message || '2FA devre dışı bırakılamadı');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Geri</Text>
      </TouchableOpacity>

      <Text style={styles.title}>🔐 İki Faktörlü Doğrulama</Text>
      <Text style={styles.subtitle}>
        Google Authenticator veya benzeri bir uygulama ile hesabınızı daha güvenli hale getirin.
      </Text>

      {isEnabled ? (
        <View style={styles.section}>
          <View style={styles.activeCard}>
            <Text style={styles.activeIcon}>✅</Text>
            <Text style={styles.activeTitle}>2FA Aktif</Text>
            <Text style={styles.activeDesc}>
              Hesabınız iki faktörlü doğrulama ile korunuyor.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.dangerButton, loading && styles.buttonDisabled]}
            onPress={handleDisable}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.dangerButtonText}>2FA'yı Devre Dışı Bırak</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.section}>
          {!setupStarted ? (
            <>
              <View style={styles.infoCard}>
                <Text style={styles.infoStep}>1. Adım</Text>
                <Text style={styles.infoText}>
                  Google Authenticator, Authy veya benzer bir uygulama indirin.
                </Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.infoStep}>2. Adım</Text>
                <Text style={styles.infoText}>
                  Aşağıdaki butona tıklayın ve QR kodu tarayın.
                </Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.infoStep}>3. Adım</Text>
                <Text style={styles.infoText}>
                  Uygulamada görünen 6 haneli kodu girerek doğrulayın.
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={handleStartSetup}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.primaryButtonText}>2FA Kurulumunu Başlat</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.sectionLabel}>QR Kodu Tarayın</Text>
              {qrCode && (
                <View style={styles.qrContainer}>
                  <Image
                    source={{ uri: qrCode }}
                    style={styles.qrImage}
                    resizeMode="contain"
                  />
                </View>
              )}

              {secret && (
                <View style={styles.secretContainer}>
                  <Text style={styles.secretLabel}>
                    QR kod çalışmazsa bu kodu elle girin:
                  </Text>
                  <Text style={styles.secretCode} selectable>{secret}</Text>
                </View>
              )}

              <Text style={styles.sectionLabel}>Doğrulama Kodunu Girin</Text>
              <TextInput
                style={styles.codeInput}
                value={verificationCode}
                onChangeText={(text) => setVerificationCode(text.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                placeholderTextColor="#7F8C8D"
                keyboardType="number-pad"
                textAlign="center"
                maxLength={6}
              />

              <TouchableOpacity
                style={[styles.primaryButton, (loading || verificationCode.length !== 6) && styles.buttonDisabled]}
                onPress={handleVerify}
                disabled={loading || verificationCode.length !== 6}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.primaryButtonText}>Doğrula ve Etkinleştir</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelButton} onPress={() => setSetupStarted(false)}>
                <Text style={styles.cancelButtonText}>İptal</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  content: { padding: 24, paddingBottom: 60 },
  back: { marginTop: 50, marginBottom: 24 },
  backText: { color: '#3498DB', fontSize: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 10 },
  subtitle: { fontSize: 14, color: '#7F8C8D', lineHeight: 22, marginBottom: 30 },
  section: { gap: 16 },
  activeCard: {
    backgroundColor: '#0D2C1A', borderRadius: 16, padding: 24,
    alignItems: 'center', borderWidth: 1, borderColor: '#27AE60',
  },
  activeIcon: { fontSize: 48, marginBottom: 12 },
  activeTitle: { fontSize: 20, fontWeight: 'bold', color: '#27AE60', marginBottom: 8 },
  activeDesc: { fontSize: 14, color: '#7F8C8D', textAlign: 'center', lineHeight: 20 },
  infoCard: {
    backgroundColor: '#1C2340', borderRadius: 12, padding: 16,
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
  },
  infoStep: { fontSize: 13, color: '#3498DB', fontWeight: '700', minWidth: 60 },
  infoText: { flex: 1, fontSize: 14, color: '#ECF0F1', lineHeight: 20 },
  sectionLabel: { fontSize: 15, fontWeight: '600', color: '#7F8C8D', marginTop: 8 },
  qrContainer: {
    backgroundColor: 'white', borderRadius: 16, padding: 16,
    alignItems: 'center', alignSelf: 'center',
  },
  qrImage: { width: 200, height: 200 },
  secretContainer: { backgroundColor: '#1C2340', borderRadius: 12, padding: 16 },
  secretLabel: { fontSize: 13, color: '#7F8C8D', marginBottom: 8 },
  secretCode: {
    fontSize: 16, color: '#3498DB', fontWeight: '600',
    letterSpacing: 2, textAlign: 'center',
  },
  codeInput: {
    backgroundColor: '#1C2340', borderRadius: 16, padding: 20,
    color: 'white', fontSize: 32, fontWeight: 'bold',
    letterSpacing: 10, width: 220, alignSelf: 'center',
    borderWidth: 2, borderColor: '#3498DB', marginTop: 4,
  },
  primaryButton: {
    backgroundColor: '#3498DB', borderRadius: 12,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  primaryButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  dangerButton: {
    backgroundColor: '#E74C3C', borderRadius: 12,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  dangerButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  cancelButton: {
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
    borderWidth: 1, borderColor: '#1C2340',
  },
  cancelButtonText: { color: '#7F8C8D', fontSize: 15 },
  buttonDisabled: { opacity: 0.5 },
});
