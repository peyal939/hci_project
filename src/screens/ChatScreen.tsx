import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  timestamp: number;
}

const dummyOtherNames = ['MeshNode-1', 'MeshNode-2', 'MeshNode-3'];

const ChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello, is anyone nearby?',
      sender: 'me',
      timestamp: Date.now() - 60000,
    },
    {
      id: '2',
      text: 'Yes, I am Rahim. How can I help?',
      sender: 'other',
      timestamp: Date.now() - 59000,
    },
    {
      id: '3',
      text: 'I need medical assistance at my location.',
      sender: 'me',
      timestamp: Date.now() - 58000,
    },
    {
      id: '4',
      text: 'Sending help. Stay calm and follow first aid instructions.',
      sender: 'other',
      timestamp: Date.now() - 57000,
    },
    {
      id: '5',
      text: 'Thank you! Can you see my location?',
      sender: 'me',
      timestamp: Date.now() - 56000,
    },
    {
      id: '6',
      text: 'Yes, received your coordinates. Help is on the way.',
      sender: 'other',
      timestamp: Date.now() - 55000,
    },
    {
      id: '7',
      text: 'Karim joined the chat.',
      sender: 'other',
      timestamp: Date.now() - 54000,
    },
    {
      id: '8',
      text: 'I am close by, will reach you in 5 minutes. - Karim',
      sender: 'other',
      timestamp: Date.now() - 53000,
    },
    {
      id: '9',
      text: 'Thank you all!',
      sender: 'me',
      timestamp: Date.now() - 52000,
    },
    {
      id: '10',
      text: 'Fatema joined the chat.',
      sender: 'other',
      timestamp: Date.now() - 51000,
    },
    {
      id: '11',
      text: 'I am a nurse, I can help with first aid.',
      sender: 'other',
      timestamp: Date.now() - 50000,
    },
  ]);
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const sendMessage = () => {
    if (input.trim() === '') return;
    const newMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'me',
      timestamp: Date.now(),
    };
    setMessages([...messages, newMessage]);
    setInput('');
    // Simulate receiving a reply from another mesh node
    setTimeout(() => {
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Received: ' + newMessage.text,
        sender: 'other',
        timestamp: Date.now(),
      };
      setMessages(msgs => [...msgs, reply]);
    }, 1000);
  };

  const renderItem = ({ item }: { item: Message }) => (
    <View style={[styles.messageContainer, item.sender === 'me' ? styles.myMessage : styles.otherMessage]}>
      <Text style={styles.messageText}>{item.text}</Text>
      <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleTimeString()}</Text>
      {item.sender === 'other' && (
        <Text style={styles.senderName}>{dummyOtherNames[Math.floor(Math.random() * dummyOtherNames.length)]}</Text>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.chatList}
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Type your message..."
          placeholderTextColor="#888"
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    paddingTop: 16,
  },
  chatList: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  messageContainer: {
    marginVertical: 4,
    padding: 10,
    borderRadius: 8,
    maxWidth: '80%',
    alignSelf: 'flex-start',
    backgroundColor: '#23272A',
    borderWidth: 1,
    borderColor: '#333',
  },
  myMessage: {
    backgroundColor: '#007AFF',
    alignSelf: 'flex-end',
    borderColor: '#0051A8',
  },
  otherMessage: {
    backgroundColor: '#23272A',
    alignSelf: 'flex-start',
    borderColor: '#333',
  },
  messageText: {
    fontSize: 16,
    color: '#fff',
  },
  timestamp: {
    fontSize: 10,
    color: '#FFD54F',
    marginTop: 2,
    textAlign: 'right',
  },
  senderName: {
    fontSize: 12,
    color: '#FFD54F',
    marginTop: 2,
    textAlign: 'left',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderTopWidth: 1,
    borderColor: '#333',
    backgroundColor: '#23272A',
  },
  input: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 20,
    paddingHorizontal: 16,
    marginRight: 8,
    backgroundColor: '#1E1E1E',
    color: '#fff',
  },
  sendButton: {
    backgroundColor: '#FFD54F',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sendButtonText: {
    color: '#1E1E1E',
    fontWeight: 'bold',
  },
});

export default ChatScreen;
