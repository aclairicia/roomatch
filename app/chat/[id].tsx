import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

interface Message {
  id: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

interface ChatUser {
  id: string;
  name: string;
  avatar: string;
  isOnline: boolean;
}

// Dummy data for users
const mockUsers: { [key: string]: ChatUser } = {
  '1': {
    id: '1',
    name: 'Sarah Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=100&h=100&fit=crop&crop=face',
    isOnline: true,
  },
  '2': {
    id: '2',
    name: 'Mike Johnson',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    isOnline: true,
  },
  '3': {
    id: '3',
    name: 'Emily Rodriguez',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    isOnline: false,
  },
  '4': {
    id: '4',
    name: 'Alex Kim',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    isOnline: false,
  },
  '5': {
    id: '5',
    name: 'Jessica Wu',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face',
    isOnline: true,
  },
  '6': {
    id: '6',
    name: 'David Brown',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
    isOnline: false,
  },
};

// Dummy messages for each conversation
const mockMessages: { [key: string]: Message[] } = {
  '1': [
    { id: '1', text: 'Hi! I saw your listing for the room in Cambridge', timestamp: '10:30 AM', isMe: false },
    { id: '2', text: 'Hey! Yes, it\'s still available. Are you interested?', timestamp: '10:32 AM', isMe: true },
    { id: '3', text: 'Definitely! Could you tell me more about the amenities?', timestamp: '10:35 AM', isMe: false },
    { id: '4', text: 'Sure! It includes WiFi, laundry access, kitchen privileges, and parking', timestamp: '10:37 AM', isMe: true },
    { id: '5', text: 'That sounds perfect! What about the lease terms?', timestamp: '10:40 AM', isMe: false },
    { id: '6', text: 'It\'s a yearly lease starting September 1st. $800/month', timestamp: '10:42 AM', isMe: true },
    { id: '7', text: 'Hey! Is the room still available?', timestamp: '2:15 PM', isMe: false },
  ],
  '2': [
    { id: '1', text: 'Hello! Is the double room in Boston still open?', timestamp: '9:15 AM', isMe: false },
    { id: '2', text: 'Hi Mike! Yes it is. Would you like to know more details?', timestamp: '9:18 AM', isMe: true },
    { id: '3', text: 'Yes please! What\'s included in the rent?', timestamp: '9:20 AM', isMe: false },
    { id: '4', text: 'Rent includes utilities, WiFi, and gym access. It\'s month-to-month at $650', timestamp: '9:25 AM', isMe: true },
    { id: '5', text: 'Thanks for the quick response!', timestamp: '9:27 AM', isMe: false },
  ],
  '3': [
    { id: '1', text: 'Hi! I\'m interested in your Somerville listing', timestamp: '8:45 AM', isMe: false },
    { id: '2', text: 'Great! It\'s a beautiful single room with a balcony', timestamp: '8:50 AM', isMe: true },
    { id: '3', text: 'That sounds amazing! When would be a good time to view it?', timestamp: '8:55 AM', isMe: false },
    { id: '4', text: 'How about this weekend? Saturday or Sunday work for you?', timestamp: '9:00 AM', isMe: true },
    { id: '5', text: 'Can we schedule a viewing?', timestamp: '11:30 AM', isMe: false },
  ],
  '4': [
    { id: '1', text: 'Is the Allston room still available?', timestamp: 'Yesterday', isMe: false },
    { id: '2', text: 'Yes! It\'s a great affordable option at $550/month', timestamp: 'Yesterday', isMe: true },
    { id: '3', text: 'What\'s the move-in process like?', timestamp: 'Yesterday', isMe: false },
    { id: '4', text: 'Just need first month + security deposit. Very straightforward!', timestamp: 'Yesterday', isMe: true },
    { id: '5', text: 'Perfect! I\'ll take it', timestamp: 'Yesterday', isMe: false },
  ],
  '5': [
    { id: '1', text: 'Hi! Interested in your Brighton listing', timestamp: '2 days ago', isMe: false },
    { id: '2', text: 'Hello Jessica! It\'s a spacious double room with parking', timestamp: '2 days ago', isMe: true },
    { id: '3', text: 'Sounds good! Are utilities included?', timestamp: '2 days ago', isMe: false },
    { id: '4', text: 'Most utilities are included, just need to split electricity', timestamp: '2 days ago', isMe: true },
    { id: '5', text: 'What about utilities?', timestamp: '1 day ago', isMe: false },
  ],
  '6': [
    { id: '1', text: 'Hey, saw your Dorchester listing', timestamp: '3 days ago', isMe: false },
    { id: '2', text: 'Hi David! It\'s a budget-friendly option at $500', timestamp: '3 days ago', isMe: true },
    { id: '3', text: 'That\'s exactly what I\'m looking for!', timestamp: '3 days ago', isMe: false },
    { id: '4', text: 'Great! When can you move in?', timestamp: '3 days ago', isMe: true },
    { id: '5', text: 'Sounds good to me', timestamp: '2 days ago', isMe: false },
  ],
};

export default function ChatScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>(mockMessages[id as string] || []);
  
  const currentUser = mockUsers[id as string];

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message: Message = {
        id: Date.now().toString(),
        text: newMessage.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true,
      };
      
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      Keyboard.dismiss();
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageContainer,
      item.isMe ? styles.myMessageContainer : styles.theirMessageContainer
    ]}>
      <View style={[
        styles.messageBubble,
        item.isMe ? styles.myMessage : styles.theirMessage
      ]}>
        <Text style={[
          styles.messageText,
          item.isMe ? styles.myMessageText : styles.theirMessageText
        ]}>
          {item.text}
        </Text>
      </View>
      <Text style={[
        styles.timestamp,
        item.isMe ? styles.myTimestamp : styles.theirTimestamp
      ]}>
        {item.timestamp}
      </Text>
    </View>
  );

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>User not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: currentUser.avatar }} style={styles.headerAvatar} />
              {currentUser.isOnline && <View style={styles.onlineIndicator} />}
            </View>
            <View>
              <Text style={styles.headerName}>{currentUser.name}</Text>
              <Text style={styles.onlineStatus}>
                {currentUser.isOnline ? 'Online' : 'Offline'}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        />

        {/* Message Input */}
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor="#9CA3AF"
              value={newMessage}
              onChangeText={setNewMessage}
              multiline
              maxLength={500}
              returnKeyType="send"
              onSubmitEditing={handleSendMessage}
            />
            <TouchableOpacity 
              style={[styles.sendButton, !newMessage.trim() && styles.sendButtonDisabled]} 
              onPress={handleSendMessage}
              disabled={!newMessage.trim()}
            >
              <Ionicons name="send" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  onlineStatus: {
    fontSize: 12,
    color: '#6B7280',
  },
  moreButton: {
    padding: 4,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: 16,
  },
  messageContainer: {
    marginVertical: 4,
    paddingHorizontal: 16,
  },
  myMessageContainer: {
    alignItems: 'flex-end',
  },
  theirMessageContainer: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
  },
  myMessage: {
    backgroundColor: '#4F46E5',
  },
  theirMessage: {
    backgroundColor: '#F3F4F6',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#FFFFFF',
  },
  theirMessageText: {
    color: '#1F2937',
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
    marginHorizontal: 8,
  },
  myTimestamp: {
    color: '#9CA3AF',
    textAlign: 'right',
  },
  theirTimestamp: {
    color: '#9CA3AF',
    textAlign: 'left',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
  },
  sendButton: {
    marginLeft: 12,
    backgroundColor: '#4F46E5',
    width: 40,
    height: 40,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
});
