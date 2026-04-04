import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import ApiService from '../services/apiService';
import DeviceTools from '../components/DeviceTools';

const ChatScreen = () => {
  const { avatar, age, user, conversations, addConversation, clearConversations } = useAppContext();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDeviceTools, setShowDeviceTools] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    if (conversations.length > 0 && flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [conversations]);

  const getSystemPrompt = () => {
    let prompt = 'Sen Apollo adında yardımcı bir yapay zeka asistansın.';
    if (age) {
      if (age < 13) {
        prompt += ' Kullanıcı bir çocuk. Basit, eğlenceli ve çocuklara uygun yanıtlar ver.';
      } else if (age < 18) {
        prompt += ' Kullanıcı bir genç. Enerjik, modern ve gençlere uygun yanıtlar ver.';
      } else if (age >= 60) {
        prompt += ' Kullanıcı yaşlı bir bireydir. Net, sabırlı ve saygılı yanıtlar ver.';
      }
    }
    if (avatar) {
      prompt += ` Avatarın ${avatar.name}.`;
    }
    return prompt;
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message.trim(),
      timestamp: new Date().toISOString(),
    };

    addConversation(userMessage);
    setMessage('');
    setLoading(true);

    try {
      const response = await ApiService.sendMessage({
        message: message.trim(),
        conversationId,
        systemPrompt: getSystemPrompt(),
        userId: user?.id,
      });

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date().toISOString(),
      };

      addConversation(assistantMessage);

      if (response.conversationId) {
        setConversationId(response.conversationId);
      }
    } catch (error) {
      Alert.alert('Hata', error.message || 'Mesaj gönderilemedi.');
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = ({ item }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageRow, isUser ? styles.userRow : styles.assistantRow]}>
        {!isUser && (
          <Text style={styles.avatarIcon}>{avatar?.emoji || '🤖'}</Text>
        )}
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.assistantBubble]}>
          <Text style={[styles.messageText, isUser ? styles.userText : styles.assistantText]}>
            {item.content}
          </Text>
          <Text style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleTimeString('tr-TR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.avatarBig}>{avatar?.emoji || '🤖'}</Text>
      <Text style={styles.welcomeTitle}>Merhaba{user?.name ? `, ${user.name}` : ''}!</Text>
      <Text style={styles.welcomeText}>Ben Apollo, yapay zeka asistanınızım. Size nasıl yardımcı olabilirim?</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.header}>
        <Text style={styles.headerAvatar}>{avatar?.emoji || '🤖'}</Text>
        <Text style={styles.headerTitle}>{avatar?.name || 'Apollo'}</Text>
        {conversations.length > 0 && (
          <TouchableOpacity onPress={clearConversations} style={styles.clearButton}>
            <Text style={styles.clearText}>Temizle</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={conversations}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messageList}
        ListEmptyComponent={renderEmptyList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {showDeviceTools && (
        <DeviceTools
          onClose={() => setShowDeviceTools(false)}
          onAction={(text) => setMessage((prev) => prev + text)}
        />
      )}

      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.toolsButton}
          onPress={() => setShowDeviceTools(!showDeviceTools)}
        >
          <Text style={styles.toolsIcon}>📎</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.textInput}
          placeholder="Bir şey sorun..."
          placeholderTextColor="#888"
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={2000}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity
          style={[styles.sendButton, loading && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={loading || !message.trim()}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.sendIcon}>➤</Text>
          )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#16213e',
    borderBottomWidth: 1,
    borderBottomColor: '#0f3460',
  },
  headerAvatar: {
    fontSize: 24,
    marginRight: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  clearButton: {
    padding: 8,
  },
  clearText: {
    color: '#e94560',
    fontSize: 13,
  },
  messageList: {
    padding: 16,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  avatarBig: {
    fontSize: 64,
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 24,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  assistantRow: {
    justifyContent: 'flex-start',
  },
  avatarIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: 16,
    padding: 12,
  },
  userBubble: {
    backgroundColor: '#e94560',
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: '#16213e',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#fff',
  },
  assistantText: {
    color: '#e0e0e0',
  },
  timestamp: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
    textAlign: 'right',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#16213e',
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
  },
  toolsButton: {
    padding: 8,
    marginRight: 8,
  },
  toolsIcon: {
    fontSize: 22,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#fff',
    maxHeight: 120,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  sendButton: {
    backgroundColor: '#e94560',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendIcon: {
    color: '#fff',
    fontSize: 16,
  },
});

export default ChatScreen;
