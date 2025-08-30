import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';

const MainAppScreen: React.FC = () => {
  const handleSOSPress = () => {
    Alert.alert(
      'SOS Alert',
      'Emergency alert would be sent to your trusted contacts',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CHT Safety Dashboard</Text>
      <Text style={styles.subtitle}>Stay safe and connected</Text>
      
      <View style={styles.content}>
        <TouchableOpacity style={styles.sosButton} onPress={handleSOSPress}>
          <Text style={styles.sosButtonText}>SOS</Text>
        </TouchableOpacity>
        
        <Text style={styles.instruction}>
          Tap the SOS button in case of emergency
        </Text>
      </View>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>Status: Safe</Text>
        <Text style={styles.locationText}>Location: Available</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 60,
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 60,
    color: '#666',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  sosButtonText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  instruction: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 30,
    color: '#666',
  },
  statusContainer: {
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  statusText: {
    fontSize: 16,
    color: '#4CAF50',
    marginBottom: 5,
  },
  locationText: {
    fontSize: 16,
    color: '#2196F3',
  },
});

export default MainAppScreen;
