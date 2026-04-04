import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import apiService from '../services/apiService';

interface AgreementStatus {
  signed: boolean;
  upToDate: boolean;
  signedAt: string | null;
}

const AGREEMENT_LABELS: Record<string, string> = {
  privacy_policy: 'Gizlilik Politikası',
  user_agreement: 'Kullanıcı Sözleşmesi',
  gdpr: 'GDPR - AB Veri Koruma',
  kvkk: 'KVKK - Kişisel Veri Koruma',
  ccpa: 'CCPA - California Gizlilik Yasası',
};

const AGREEMENT_DESCRIPTIONS: Record<string, string> = {
  privacy_policy: 'Verilerinizin nasıl toplandığı, kullanıldığı ve korunduğu hakkında bilgi.',
  user_agreement: 'Apollo uygulamasını kullanım koşulları ve şartları.',
  gdpr: 'Avrupa Birliği Genel Veri Koruma Tüzüğü kapsamında haklarınız.',
  kvkk: 'Kişisel Verilerin Korunması Kanunu kapsamında haklarınız.',
  ccpa: 'California Tüketici Gizlilik Yasası kapsamında haklarınız.',
};

export default function LegalAgreementScreen() {
  const navigation = useNavigation<any>();
  const [agreementStatus, setAgreementStatus] = useState<Record<string, AgreementStatus>>({});
  const [requiredAgreements, setRequiredAgreements] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [allSigned, setAllSigned] = useState(false);

  useEffect(() => {
    loadAgreements();
  }, []);

  async function loadAgreements() {
    try {
      const [statusRes, infoRes] = await Promise.all([
        apiService.get('/compliance/agreements/status'),
        apiService.get('/compliance/agreements'),
      ]);
      setAgreementStatus(statusRes.status);
      setRequiredAgreements(statusRes.requiredAgreements);
      setAllSigned(statusRes.allSigned);
    } catch (err: any) {
      Alert.alert('Hata', 'Sözleşme bilgileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  }

  async function signAll() {
    setSigning(true);
    try {
      await apiService.post('/compliance/agreements/sign-all');
      await loadAgreements();
    } catch (err: any) {
      Alert.alert('Hata', err.message || 'Sözleşmeler imzalanamadı');
    } finally {
      setSigning(false);
    }
  }

  function handleContinue() {
    navigation.navigate('Permissions');
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#3498DB" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerIcon}>⚖️</Text>
        <Text style={styles.title}>Yasal Belgeler</Text>
        <Text style={styles.subtitle}>
          Devam etmek için aşağıdaki belgeleri incelemeniz ve kabul etmeniz gerekmektedir.
        </Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {requiredAgreements.map((type) => {
          const status = agreementStatus[type];
          const signed = status?.signed && status?.upToDate;

          return (
            <View key={type} style={[styles.agreementCard, signed && styles.signedCard]}>
              <View style={styles.cardHeader}>
                <Text style={styles.checkIcon}>{signed ? '✅' : '📄'}</Text>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{AGREEMENT_LABELS[type] || type}</Text>
                  <Text style={styles.cardDesc}>{AGREEMENT_DESCRIPTIONS[type] || ''}</Text>
                </View>
              </View>
              {signed && status?.signedAt && (
                <Text style={styles.signedDate}>
                  İmzalandı: {new Date(status.signedAt).toLocaleDateString('tr-TR')}
                </Text>
              )}
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        {!allSigned ? (
          <TouchableOpacity
            style={[styles.signButton, signing && styles.buttonDisabled]}
            onPress={signAll}
            disabled={signing}
          >
            {signing ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.signButtonText}>Tümünü Oku ve Kabul Et ✓</Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
            <Text style={styles.continueButtonText}>Devam Et →</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.footerNote}>
          Bu belgeler Apollo-0.1 v1.0.0 için geçerlidir. KVKK, GDPR ve CCPA standartlarına uygundur.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  loadingContainer: { flex: 1, backgroundColor: '#0A0E21', justifyContent: 'center', alignItems: 'center' },
  header: { padding: 24, paddingTop: 60, alignItems: 'center' },
  headerIcon: { fontSize: 50, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: 'bold', color: 'white', marginBottom: 8 },
  subtitle: { fontSize: 13, color: '#7F8C8D', textAlign: 'center', lineHeight: 20 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, gap: 12 },
  agreementCard: {
    backgroundColor: '#1C2340',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2C3E66',
  },
  signedCard: { borderColor: '#27AE60' },
  cardHeader: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  checkIcon: { fontSize: 24 },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: 'white', marginBottom: 4 },
  cardDesc: { fontSize: 12, color: '#7F8C8D', lineHeight: 18 },
  signedDate: { fontSize: 11, color: '#27AE60', marginTop: 8 },
  footer: { padding: 20, gap: 12 },
  signButton: { backgroundColor: '#3498DB', borderRadius: 12, padding: 16, alignItems: 'center' },
  buttonDisabled: { opacity: 0.6 },
  signButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  continueButton: { backgroundColor: '#27AE60', borderRadius: 12, padding: 16, alignItems: 'center' },
  continueButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  footerNote: { fontSize: 11, color: '#7F8C8D', textAlign: 'center', lineHeight: 18 },
});
