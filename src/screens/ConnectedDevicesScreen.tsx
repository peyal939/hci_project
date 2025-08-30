import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Dummy data for connected devices
const connectedDevices = [
  { id: '1', name: 'CHT-Safety-Node-01', status: 'Connected' },
  { id: '2', name: 'CHT-Safety-Node-02', status: 'Connected' },
  { id: '3', name: 'CHT-Safety-Node-03', status: 'Disconnected' },
  { id: '4', name: 'CHT-Safety-Node-04', status: 'Connected' },
];

const ConnectedDevicesScreen = () => {
  const renderDevice = ({ item }: { item: { id: string; name: string; status: string } }) => (
    <View style={styles.deviceCard}>
      <Ionicons name={item.status === 'Connected' ? 'bluetooth' : 'bluetooth-outline'} size={24} color={item.status === 'Connected' ? '#4CAF50' : '#ccc'} />
      <View style={{ marginLeft: 12 }}>
        <Text style={styles.deviceName}>{item.name}</Text>
        <Text style={[styles.deviceStatus, item.status === 'Connected' ? styles.connected : styles.disconnected]}>{item.status}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={connectedDevices}
        keyExtractor={item => item.id}
        renderItem={renderDevice}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    padding: 16,
  },
  listContainer: {
    paddingBottom: 24,
  },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  deviceName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  deviceStatus: {
    fontSize: 15,
    marginTop: 4,
  },
  connected: {
    color: '#4CAF50',
    fontWeight: '700',
  },
  disconnected: {
    color: '#ccc',
    fontWeight: '700',
  },
});

export default ConnectedDevicesScreen;
