import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import apiService from '../services/apiService';

interface DashboardStats {
  users: number;
  activeUsers: number;
  pendingApproval: number;
  conversations: number;
  messages: number;
  deletionRequests: number;
}

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: number;
  is_approved: number;
  created_at: string;
}

export default function AdminScreen() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users'>('dashboard');

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    try {
      const [dashRes, usersRes] = await Promise.all([
        apiService.get('/admin/dashboard'),
        apiService.get('/admin/users'),
      ]);
      setStats(dashRes.stats);
      setUsers(usersRes.users);
    } catch (err: any) {
      Alert.alert('Hata', err.message || 'Yönetici paneli yüklenemedi');
    } finally {
      setLoading(false);
    }
  }

  async function approveUser(userId: string) {
    try {
      await apiService.post(`/admin/users/${userId}/approve`);
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, is_approved: 1 } : u));
      Alert.alert('Başarılı', 'Kullanıcı onaylandı');
    } catch (err: any) {
      Alert.alert('Hata', err.message);
    }
  }

  async function suspendUser(userId: string) {
    Alert.alert('Askıya Al', 'Bu kullanıcıyı askıya almak istediğinizden emin misiniz?', [
      { text: 'İptal' },
      {
        text: 'Askıya Al',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiService.post(`/admin/users/${userId}/suspend`);
            setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, is_active: 0 } : u));
          } catch (err: any) {
            Alert.alert('Hata', err.message);
          }
        },
      },
    ]);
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
        <Text style={styles.title}>🛡️ Yönetici Paneli</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, activeTab === 'dashboard' && styles.activeTab]} onPress={() => setActiveTab('dashboard')}>
          <Text style={[styles.tabText, activeTab === 'dashboard' && styles.activeTabText]}>Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'users' && styles.activeTab]} onPress={() => setActiveTab('users')}>
          <Text style={[styles.tabText, activeTab === 'users' && styles.activeTabText]}>Kullanıcılar</Text>
          {stats && stats.pendingApproval > 0 && (
            <View style={styles.badge}><Text style={styles.badgeText}>{stats.pendingApproval}</Text></View>
          )}
        </TouchableOpacity>
      </View>

      {activeTab === 'dashboard' && stats && (
        <ScrollView contentContainerStyle={styles.dashContent}>
          <Text style={styles.sectionTitle}>İstatistikler</Text>
          <View style={styles.statsGrid}>
            {[
              { label: 'Toplam Kullanıcı', value: stats.users, icon: '👥' },
              { label: 'Aktif', value: stats.activeUsers, icon: '✅' },
              { label: 'Onay Bekleyen', value: stats.pendingApproval, icon: '⏳', highlight: stats.pendingApproval > 0 },
              { label: 'Konuşmalar', value: stats.conversations, icon: '💬' },
              { label: 'Mesajlar', value: stats.messages, icon: '📨' },
              { label: 'Silme Talebi', value: stats.deletionRequests, icon: '🗑️', highlight: stats.deletionRequests > 0 },
            ].map((stat, i) => (
              <View key={i} style={[styles.statCard, (stat as any).highlight && styles.statCardHighlight]}>
                <Text style={styles.statIcon}>{stat.icon}</Text>
                <Text style={[styles.statValue, (stat as any).highlight && styles.statValueHighlight]}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {activeTab === 'users' && (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.usersList}
          renderItem={({ item }) => (
            <View style={styles.userCard}>
              <View style={styles.userCardHeader}>
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>{item.name[0]?.toUpperCase()}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{item.name}</Text>
                  <Text style={styles.userEmail}>{item.email}</Text>
                  <View style={styles.statusRow}>
                    <Text style={[styles.statusBadge, item.is_active ? styles.active : styles.inactive]}>
                      {item.is_active ? 'Aktif' : 'Pasif'}
                    </Text>
                    <Text style={[styles.statusBadge, item.is_approved ? styles.approved : styles.pending]}>
                      {item.is_approved ? 'Onaylı' : 'Beklemede'}
                    </Text>
                    {item.role === 'admin' && <Text style={styles.adminBadge}>Admin</Text>}
                  </View>
                </View>
              </View>
              <View style={styles.userActions}>
                {!item.is_approved && (
                  <TouchableOpacity style={styles.approveBtn} onPress={() => approveUser(item.id)}>
                    <Text style={styles.approveBtnText}>✓ Onayla</Text>
                  </TouchableOpacity>
                )}
                {item.is_active && (
                  <TouchableOpacity style={styles.suspendBtn} onPress={() => suspendUser(item.id)}>
                    <Text style={styles.suspendBtnText}>Askıya Al</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  loadingContainer: { flex: 1, backgroundColor: '#0A0E21', justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, paddingTop: 55, borderBottomWidth: 1, borderBottomColor: '#1C2340' },
  title: { fontSize: 22, fontWeight: 'bold', color: 'white' },
  tabs: { flexDirection: 'row', backgroundColor: '#1C2340', margin: 16, borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  activeTab: { backgroundColor: '#3498DB' },
  tabText: { color: '#7F8C8D', fontSize: 14, fontWeight: '600' },
  activeTabText: { color: 'white' },
  badge: { backgroundColor: '#E74C3C', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  dashContent: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: 'white', marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47%', backgroundColor: '#1C2340', borderRadius: 12, padding: 16, alignItems: 'center', gap: 6 },
  statCardHighlight: { borderWidth: 1, borderColor: '#E74C3C' },
  statIcon: { fontSize: 28 },
  statValue: { fontSize: 28, fontWeight: 'bold', color: 'white' },
  statValueHighlight: { color: '#E74C3C' },
  statLabel: { fontSize: 12, color: '#7F8C8D', textAlign: 'center' },
  usersList: { padding: 16, gap: 12 },
  userCard: { backgroundColor: '#1C2340', borderRadius: 12, padding: 14, gap: 10 },
  userCardHeader: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  userAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#3498DB', alignItems: 'center', justifyContent: 'center' },
  userAvatarText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '600', color: 'white' },
  userEmail: { fontSize: 12, color: '#7F8C8D', marginTop: 2 },
  statusRow: { flexDirection: 'row', gap: 6, marginTop: 6 },
  statusBadge: { fontSize: 11, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  active: { color: '#27AE60', backgroundColor: '#0D2C1A' },
  inactive: { color: '#E74C3C', backgroundColor: '#2C1528' },
  approved: { color: '#27AE60', backgroundColor: '#0D2C1A' },
  pending: { color: '#F39C12', backgroundColor: '#2C2010' },
  adminBadge: { fontSize: 11, color: '#F39C12', backgroundColor: '#2C2010', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  userActions: { flexDirection: 'row', gap: 10 },
  approveBtn: { flex: 1, backgroundColor: '#27AE60', borderRadius: 8, padding: 10, alignItems: 'center' },
  approveBtnText: { color: 'white', fontSize: 13, fontWeight: '600' },
  suspendBtn: { flex: 1, backgroundColor: '#1C2340', borderRadius: 8, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#E74C3C' },
  suspendBtnText: { color: '#E74C3C', fontSize: 13, fontWeight: '600' },
});
