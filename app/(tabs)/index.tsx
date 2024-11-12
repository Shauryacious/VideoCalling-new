import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, Button, Text, FlatList, KeyboardAvoidingView, Platform } from 'react-native';

const HomeScreen = () => {
  const [message, setMessage] = useState<string>(''); // Explicitly type the useState for string
  const [localMessages, setLocalMessages] = useState<string[]>([]); // Specify that it is an array of strings
  const [remoteMessages, setRemoteMessages] = useState<string[]>([]); // Specify that it is an array of strings
  const [ws, setWs] = useState<WebSocket | null>(null); // Allow WebSocket or null

  useEffect(() => {
    const webSocket = new WebSocket('ws://192.168.141.246:3128?id=yourMeetingId');
    webSocket.onopen = () => {
      console.log('Connected to the server');
    };
    webSocket.onmessage = (event) => {
      try {
        const parsedData = JSON.parse(event.data);
        setRemoteMessages(prevMessages => [...prevMessages, parsedData.data || parsedData]);
      } catch (error) {
        // If the data is not JSON, add it directly
        setRemoteMessages(prevMessages => [...prevMessages, event.data]);
      }
    };
    webSocket.onclose = () => console.log('Disconnected from the server');
    setWs(webSocket);
    return () => {
      webSocket.close();
    };
  }, []);

  const sendMessage = () => {
    if (ws && ws.readyState === WebSocket.OPEN && message !== '') {
      const jsonMessage = JSON.stringify({ type: 'chat', data: message });
      ws.send(jsonMessage);
      setLocalMessages(prevMessages => [...prevMessages, message]);
      setMessage('');
    } else {
      console.log('WebSocket is not open.');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <View style={styles.remoteMessages}>
        <Text style={styles.header}>Remote Messages</Text>
        <FlatList
          data={remoteMessages}
          renderItem={({ item }) => <Text style={styles.message}>{item}</Text>}
          keyExtractor={(_, index) => `remote-${index}`}
        />
      </View>
      <View style={styles.localMessages}>
        <Text style={styles.header}>Local Messages</Text>
        <FlatList
          data={localMessages}
          renderItem={({ item }) => <Text style={styles.message}>{item}</Text>}
          keyExtractor={(_, index) => `local-${index}`}
        />
      </View>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder="Type your message here..."
        />
        <Button title="Send" onPress={sendMessage} />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  remoteMessages: {
    flex: 1,
    backgroundColor: '#F0D9FF',
    marginTop: 25,
  },
  localMessages: {
    flex: 1,
    backgroundColor: '#D0EFC1',
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: '#ddd',
  },
  input: {
    flex: 1,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
  },
  message: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  header: {
    fontWeight: 'bold',
    padding: 10,
    backgroundColor: '#f1f1f1',
  },
});

export default HomeScreen;
