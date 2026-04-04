import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import apiService from '../services/apiService';
import { useAvatar } from '../contexts/AvatarContext';
import AvatarComponent from '../components/Avatar/AvatarComponent';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: string;
  created_at: string;
}

interface Conversation {
  id: string;
  title: string;
  language: string;
}

export default function ChatScreen() {
  const navigation = useNavigation<any>();
  const { setSpeaking, setThinking, setListening } = useAvatar();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [showConversations, setShowConversations] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (activeConversation) {
      loadMessages(activeConversation.id);
    }
  }, [activeConversation]);

  async function loadConversations() {
    try {
      const res = await apiService.get('/chat/conversations');
      setConversations(res.conversations);
      if (res.conversations.length > 0 && !activeConversation) {
        setActiveConversation(res.conversations[0]);
      }
    } catch (_e) {}
  }

  async function loadMessages(convId: string) {
    try {
      const res = await apiService.get(`/chat/conversations/${convId}/messages`);
      setMessages(res.messages);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 100);
    } catch (_e) {}
  }

  async function createNewConversation() {
    try {
      const res = await apiService.post('/chat/conversations', { title: 'Yeni Konuşma' });
      const newConv: Conversation = { id: res.conversationId, title: 'Yeni Konuşma', language: 'tr' };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversation(newConv);
      setMessages([]);
      setShowConversations(false);
    } catch (err: any) {
      Alert.alert('Hata', err.message);
    }
  }

  async function sendMessage() {
    if (!inputText.trim() || sending) return;

    let convId = activeConversation?.id;

    if (!convId) {
      try {
        const res = await apiService.post('/chat/conversations', { title: inputText.slice(0, 50) });
        convId = res.conversationId;
        const newConv: Conversation = { id: convId!, title: inputText.slice(0, 50), language: 'tr' };
        setConversations((prev) => [newConv, ...prev]);
        setActiveConversation(newConv);
      } catch (err: any) {
        Alert.alert('Hata', err.message);
        return;
      }
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      language: 'tr',
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setSending(true);
    setThinking(true);

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const res = await apiService.post(`/chat/conversations/${convId}/messages`, {
        message: userMessage.content,
      });

      setThinking(false);
      setSpeaking(true);

      const assistantMsg: Message = {
        ...res.assistantMessage,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

      // Stop speaking animation after estimated reading time
      const wordsPerSecond = 2.5;
      const wordCount = assistantMsg.content.split(' ').length;
      const duration = Math.max(2000, (wordCount / wordsPerSecond) * 1000);
      setTimeout(() => setSpeaking(false), duration);
    } catch (err: any) {
      setThinking(false);
      setSpeaking(false);
      Alert.alert('Hata', err.message || 'Mesaj gönderilemedi');
    } finally {
      setSending(false);
    }
  }

  function renderMessage({ item }: { item: Message }) {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageRow, isUser && styles.userMessageRow]}>
        {!isUser && (
          <View style={styles.miniAvatar}>
            <Text style={styles.miniAvatarText}>A</Text>
          </View>
        )}
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.assistantBubble]}>
          <Text style={[styles.messageText, isUser && styles.userMessageText]}>{item.content}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setShowConversations(!showConversations)}>
          <Text style={styles.headerTitle}>
            {activeConversation?.title?.slice(0, 20) || 'Apollo'} ▾
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.newChatButton} onPress={createNewConversation}>
          <Text style={styles.newChatText}>+ Yeni</Text>
        </TouchableOpacity>
      </View>

      {/* Conversations list */}
      {showConversations && (
        <View style={styles.conversationsList}>
          {conversations.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.conversationItem, c.id === activeConversation?.id && styles.activeConvItem]}
              onPress={() => { setActiveConversation(c); setShowConversations(false); }}
            >
              <Text style={styles.conversationTitle} numberOfLines={1}>{c.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Avatar mini display */}
      <View style={styles.avatarBar}>
        <AvatarComponent width={80} height={120} showFullBody={false} />
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text style={styles.emptyChatText}>🤖</Text>
              <Text style={styles.emptyChatTitle}>Apollo'ya merhaba deyin!</Text>
              <Text style={styles.emptyChatDesc}>Herhangi bir konuda soru sorabilirsiniz.</Text>
            </View>
          }
        />

        {sending && (
          <View style={styles.thinkingRow}>
            <View style={styles.miniAvatar}><Text style={styles.miniAvatarText}>A</Text></View>
            <View style={styles.thinkingBubble}>
              <ActivityIndicator color="#3498DB" size="small" />
              <Text style={styles.thinkingText}>Düşünüyor...</Text>
            </View>
          </View>
        )}

        {/* Input */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Mesajınızı yazın..."
            placeholderTextColor="#7F8C8D"
            multiline
            maxLength={8000}
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity
            style={[styles.sendButton, (!inputText.trim() || sending) && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!inputText.trim() || sending}
          >
            <Text style={styles.sendButtonText}>→</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E21' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, paddingTop: 52, backgroundColor: '#0A0E21', borderBottomWidth: 1, borderBottomColor: '#1C2340',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  newChatButton: { backgroundColor: '#1C2340', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  newChatText: { color: '#3498DB', fontSize: 13, fontWeight: '600' },
  conversationsList: { backgroundColor: '#1C2340', maxHeight: 200, borderBottomWidth: 1, borderBottomColor: '#2C3E66' },
  conversationItem: { padding: 14, borderBottomWidth: 1, borderBottomColor: '#2C3E66' },
  activeConvItem: { backgroundColor: '#1A3050' },
  conversationTitle: { color: 'white', fontSize: 14 },
  avatarBar: { alignItems: 'center', paddingVertical: 10, backgroundColor: '#0D1226', borderBottomWidth: 1, borderBottomColor: '#1C2340' },
  chatArea: { flex: 1 },
  messagesList: { padding: 16, gap: 12, flexGrow: 1 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  userMessageRow: { flexDirection: 'row-reverse' },
  miniAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#3498DB', alignItems: 'center', justifyContent: 'center' },
  miniAvatarText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  messageBubble: { maxWidth: '78%', borderRadius: 16, padding: 12 },
  userBubble: { backgroundColor: '#3498DB', borderBottomRightRadius: 4 },
  assistantBubble: { backgroundColor: '#1C2340', borderBottomLeftRadius: 4 },
  messageText: { color: '#ECF0F1', fontSize: 15, lineHeight: 22 },
  userMessageText: { color: 'white' },
  thinkingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16 },
  thinkingBubble: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1C2340', borderRadius: 16, padding: 12 },
  thinkingText: { color: '#7F8C8D', fontSize: 13 },
  emptyChat: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyChatText: { fontSize: 60, marginBottom: 16 },
  emptyChatTitle: { fontSize: 18, fontWeight: '600', color: 'white', marginBottom: 8 },
  emptyChatDesc: { fontSize: 14, color: '#7F8C8D', textAlign: 'center' },
  inputRow: { flexDirection: 'row', gap: 10, padding: 12, backgroundColor: '#0A0E21', borderTopWidth: 1, borderTopColor: '#1C2340' },
  input: { flex: 1, backgroundColor: '#1C2340', borderRadius: 12, padding: 12, color: 'white', fontSize: 15, maxHeight: 120, borderWidth: 1, borderColor: '#2C3E66' },
  sendButton: { backgroundColor: '#3498DB', borderRadius: 12, width: 46, alignItems: 'center', justifyContent: 'center' },
  sendButtonDisabled: { opacity: 0.4 },
  sendButtonText: { color: 'white', fontSize: 22, fontWeight: 'bold' },
});
