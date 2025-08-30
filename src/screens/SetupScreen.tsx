import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { userProfileService } from '../services/UserProfileService';
import { UserProfile, TrustedContact, MedicalInfo } from '../types/userTypes';

interface SetupScreenProps {
  navigation: any;
  onSetupComplete: () => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ navigation, onSetupComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>(userProfileService.createDefaultProfile());
  const [newContact, setNewContact] = useState({ name: '', phoneNumber: '', relationship: '' });
  const [allergyInput, setAllergyInput] = useState('');
  
  const allergyInputRef = useRef<TextInput>(null);

  const totalSteps = 4;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      completeSetup();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeSetup = async () => {
    try {
      // Validate minimum requirements
      if (!profile.name || profile.trustedContacts.length === 0) {
        Alert.alert(
          'Setup Incomplete',
          'Please provide your name and at least one trusted contact before continuing.',
          [{ text: 'OK' }]
        );
        return;
      }

      await userProfileService.saveUserProfile(profile);
      await userProfileService.markSetupCompleted();
      
      Alert.alert(
        'Setup Complete! 🎉',
        'Your safety profile has been created. You can now use the emergency alert features.',
        [
          {
            text: 'Get Started',
            onPress: () => {
              onSetupComplete && onSetupComplete();
              navigation.replace('Home');
            },
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save your profile. Please try again.');
    }
  };

  const addTrustedContact = () => {
    if (!newContact.name || !newContact.phoneNumber) {
      Alert.alert('Missing Information', 'Please provide both name and phone number.');
      return;
    }

    const contact: TrustedContact = {
      id: `contact_${Date.now()}`,
      name: newContact.name,
      phoneNumber: newContact.phoneNumber,
      relationship: newContact.relationship || 'Friend',
      isPrimary: profile.trustedContacts.length === 0, // First contact is primary
    };

    setProfile({
      ...profile,
      trustedContacts: [...profile.trustedContacts, contact],
    });

    setNewContact({ name: '', phoneNumber: '', relationship: '' });
  };

  const removeTrustedContact = (contactId: string) => {
    setProfile({
      ...profile,
      trustedContacts: profile.trustedContacts.filter(c => c.id !== contactId),
    });
  };

  const updateMedicalInfo = (field: keyof MedicalInfo, value: any) => {
    setProfile({
      ...profile,
      medicalInfo: {
        ...profile.medicalInfo,
        [field]: value,
      },
    });
  };

  const addAllergy = (allergy: string) => {
    if (allergy && !profile.medicalInfo.allergies.includes(allergy)) {
      updateMedicalInfo('allergies', [...profile.medicalInfo.allergies, allergy]);
    }
  };

  const removeAllergy = (allergy: string) => {
    updateMedicalInfo('allergies', profile.medicalInfo.allergies.filter(a => a !== allergy));
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Personal Information</Text>
      <Text style={styles.stepDescription}>
        This information will be included in emergency alerts to help responders identify and assist you.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Your Name *</Text>
        <TextInput
          style={styles.input}
          value={profile.name}
          onChangeText={(text) => setProfile({ ...profile, name: text })}
          placeholder="Enter your full name"
          placeholderTextColor="#666"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Age</Text>
        <TextInput
          style={styles.input}
          value={profile.age ? profile.age.toString() : ''}
          onChangeText={(text) => setProfile({ ...profile, age: parseInt(text) || 0 })}
          placeholder="Enter your age"
          placeholderTextColor="#666"
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Language Preference</Text>
        <View style={styles.languageContainer}>
          <TouchableOpacity
            style={[styles.languageButton, profile.language === 'en' && styles.languageButtonActive]}
            onPress={() => setProfile({ ...profile, language: 'en' })}
          >
            <Text style={[styles.languageText, profile.language === 'en' && styles.languageTextActive]}>
              English
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.languageButton, profile.language === 'bn' && styles.languageButtonActive]}
            onPress={() => setProfile({ ...profile, language: 'bn' })}
          >
            <Text style={[styles.languageText, profile.language === 'bn' && styles.languageTextActive]}>
              বাংলা
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Trusted Contacts</Text>
      <Text style={styles.stepDescription}>
        Add family and friends who should be notified during emergencies. At least one contact is required.
      </Text>

      {/* Existing Contacts */}
      {profile.trustedContacts.map((contact, index) => (
        <View key={contact.id} style={styles.contactCard}>
          <View style={styles.contactInfo}>
            <Text style={styles.contactName}>
              {contact.name} {contact.isPrimary && '⭐'}
            </Text>
            <Text style={styles.contactPhone}>{contact.phoneNumber}</Text>
            <Text style={styles.contactRelation}>{contact.relationship}</Text>
          </View>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeTrustedContact(contact.id)}
          >
            <Ionicons name="trash" size={20} color="#FF5722" />
          </TouchableOpacity>
        </View>
      ))}

      {/* Add New Contact */}
      <View style={styles.addContactContainer}>
        <Text style={styles.addContactTitle}>Add New Contact</Text>
        
        <TextInput
          style={styles.input}
          value={newContact.name}
          onChangeText={(text) => setNewContact({ ...newContact, name: text })}
          placeholder="Contact name (e.g., Rahim, Karim, Fatema)"
          placeholderTextColor="#666"
        />
        
        <TextInput
          style={styles.input}
          value={newContact.phoneNumber}
          onChangeText={(text) => setNewContact({ ...newContact, phoneNumber: text })}
          placeholder="Phone number (e.g., +8801712345678)"
          placeholderTextColor="#666"
          keyboardType="phone-pad"
        />
        
        <TextInput
          style={styles.input}
          value={newContact.relationship}
          onChangeText={(text) => setNewContact({ ...newContact, relationship: text })}
          placeholder="Relationship (e.g., Bhai, Apa, Bondhu)"
          placeholderTextColor="#666"
        />
        
        <TouchableOpacity style={styles.addButton} onPress={addTrustedContact}>
          <Ionicons name="add" size={20} color="#FFF" />
          <Text style={styles.addButtonText}>Add Contact</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Medical Information</Text>
      <Text style={styles.stepDescription}>
        This critical information helps emergency responders provide appropriate care.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Blood Type</Text>
        <View style={styles.bloodTypeContainer}>
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.bloodTypeButton,
                profile.medicalInfo.bloodType === type && styles.bloodTypeButtonActive
              ]}
              onPress={() => updateMedicalInfo('bloodType', type)}
            >
              <Text style={[
                styles.bloodTypeText,
                profile.medicalInfo.bloodType === type && styles.bloodTypeTextActive
              ]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Known Allergies</Text>
        <View style={styles.allergiesContainer}>
          {profile.medicalInfo.allergies.map((allergy, index) => (
            <View key={index} style={styles.allergyTag}>
              <Text style={styles.allergyText}>{allergy}</Text>
              <TouchableOpacity onPress={() => removeAllergy(allergy)}>
                <Ionicons name="close" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
        <TextInput
          ref={allergyInputRef}
          style={styles.input}
          value={allergyInput}
          onChangeText={setAllergyInput}
          placeholder="Add allergy (e.g., Peanuts, Shellfish)"
          placeholderTextColor="#666"
          onSubmitEditing={() => {
            if (allergyInput.trim()) {
              addAllergy(allergyInput.trim());
              setAllergyInput('');
            }
          }}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Emergency Medical Contact</Text>
        <TextInput
          style={styles.input}
          value={profile.medicalInfo.emergencyContactName}
          onChangeText={(text) => updateMedicalInfo('emergencyContactName', text)}
          placeholder="Doctor/Hospital name (e.g., Dr. Anwar, Rangamati General Hospital)"
          placeholderTextColor="#666"
        />
        <TextInput
          style={styles.input}
          value={profile.medicalInfo.emergencyContactPhone}
          onChangeText={(text) => updateMedicalInfo('emergencyContactPhone', text)}
          placeholder="Doctor/Hospital phone (e.g., +88035162259)"
          placeholderTextColor="#666"
          keyboardType="phone-pad"
        />
      </View>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Emergency Message</Text>
      <Text style={styles.stepDescription}>
        Customize the message that will be sent during emergencies. This will be combined with your location and medical information.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Custom Emergency Message</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={profile.customMessage}
          onChangeText={(text) => setProfile({ ...profile, customMessage: text })}
          placeholder="Enter your emergency message..."
          placeholderTextColor="#666"
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.previewContainer}>
        <Text style={styles.previewTitle}>Message Preview:</Text>
        <View style={styles.previewBox}>
          <Text style={styles.previewText}>
            🚨 EMERGENCY ALERT 🚨{'\n\n'}
            Name: {profile.name || '[Your Name]'}{'\n'}
            Location: [GPS Coordinates]{'\n'}
            Google Maps: [Location Link]{'\n\n'}
            {profile.customMessage}{'\n\n'}
            {profile.medicalInfo.bloodType && `🩸 Blood Type: ${profile.medicalInfo.bloodType}\n`}
            {profile.medicalInfo.allergies.length > 0 && `⚠️ Allergies: ${profile.medicalInfo.allergies.join(', ')}\n`}
            Time: [Current Time]{'\n'}
            Sent via CHT Safety App
          </Text>
        </View>
      </View>
    </View>
  );

  const getStepContent = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      default: return renderStep1();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Setup Your Safety Profile</Text>
        <Text style={styles.stepIndicator}>
          Step {currentStep} of {totalSteps}
        </Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View 
          style={[
            styles.progressBar, 
            { width: `${(currentStep / totalSteps) * 100}%` }
          ]} 
        />
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {getStepContent()}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.navigation}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={20} color="#007AFF" />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {currentStep === totalSteps ? 'Complete Setup' : 'Next'}
          </Text>
          {currentStep < totalSteps && <Ionicons name="arrow-forward" size={20} color="#FFF" />}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  stepIndicator: {
    fontSize: 16,
    color: '#666',
  },
  progressContainer: {
    height: 4,
    backgroundColor: '#E0E0E0',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  stepContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  stepDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#FFF',
    marginBottom: 10,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  languageContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  languageButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  languageButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  languageText: {
    fontSize: 16,
    color: '#666',
  },
  languageTextActive: {
    color: '#FFF',
  },
  contactCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 10,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  contactPhone: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  contactRelation: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  removeButton: {
    padding: 8,
  },
  addContactContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  addContactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bloodTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFF',
  },
  bloodTypeButtonActive: {
    backgroundColor: '#FF5722',
    borderColor: '#FF5722',
  },
  bloodTypeText: {
    fontSize: 14,
    color: '#666',
  },
  bloodTypeTextActive: {
    color: '#FFF',
  },
  allergiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  allergyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF9800',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  allergyText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '500',
  },
  previewContainer: {
    marginTop: 20,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  previewBox: {
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  previewText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  nextButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SetupScreen;
