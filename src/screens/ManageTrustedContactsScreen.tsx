import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

// Dummy data for trusted contacts
interface TrustedContact {
  id: string;
  name: string;
  phone: string;
}

interface MedicalInfo {
  bloodType: string;
  allergies: string[];
  medications: string[];
  medicalConditions: string[];
}

const trustedContacts: TrustedContact[] = [
  { id: '1', name: 'Father', phone: '+880123456789' },
  { id: '2', name: 'Mother', phone: '+880987654321' },
];

const medicalInfo: MedicalInfo = {
  bloodType: 'O+',
  allergies: ['Penicillin'],
  medications: ['Paracetamol'],
  medicalConditions: ['Asthma'],
};

const ManageTrustedContactsScreen = () => {
  const renderContact = ({ item }: { item: TrustedContact }) => (
    <View style={styles.contactCard}>
      <Text style={styles.contactName}>{item.name}</Text>
      <Text style={styles.contactPhone}>{item.phone}</Text>
      <TouchableOpacity style={styles.editButton}>
        <Text style={styles.editButtonText}>Edit</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={trustedContacts}
        keyExtractor={item => item.id}
        renderItem={renderContact}
        contentContainerStyle={styles.listContainer}
      />
      <TouchableOpacity style={styles.addButton}>
        <Text style={styles.addButtonText}>Add New Contact</Text>
      </TouchableOpacity>
      <View style={styles.medicalInfoSection}>
        <Text style={styles.medicalHeader}>Medical Info</Text>
        <Text style={styles.medicalLabel}>Blood Type: <Text style={styles.medicalValue}>{medicalInfo.bloodType}</Text></Text>
        <Text style={styles.medicalLabel}>Allergies: <Text style={styles.medicalValue}>{medicalInfo.allergies.join(', ') || 'None'}</Text></Text>
        <Text style={styles.medicalLabel}>Medications: <Text style={styles.medicalValue}>{medicalInfo.medications.join(', ') || 'None'}</Text></Text>
        <Text style={styles.medicalLabel}>Conditions: <Text style={styles.medicalValue}>{medicalInfo.medicalConditions.join(', ') || 'None'}</Text></Text>
      </View>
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
  contactCard: {
    backgroundColor: '#2A2A2A',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  contactName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  contactPhone: {
    color: '#ccc',
    fontSize: 15,
    marginBottom: 8,
  },
  editButton: {
    backgroundColor: '#1976D2',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
  },
  editButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  addButton: {
    backgroundColor: '#1976D2',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  medicalInfoSection: {
    backgroundColor: '#2A2A2A',
    borderRadius: 10,
    padding: 16,
    marginTop: 24,
  },
  medicalHeader: {
    color: '#00838F',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  medicalLabel: {
    color: '#fff',
    fontSize: 15,
    marginBottom: 4,
  },
  medicalValue: {
    color: '#00838F',
    fontWeight: '600',
  },
});

export default ManageTrustedContactsScreen;
