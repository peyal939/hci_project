import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, TrustedContact, MedicalInfo, OFFICIAL_CONTACTS, OfficialContact } from '../types/userTypes';

const USER_PROFILE_KEY = 'user_profile';
const SETUP_COMPLETED_KEY = 'setup_completed';

/**
 * UserProfileService - Manages user profile, trusted contacts, and medical information
 * This service handles all user-specific data required for emergency alerts
 */
class UserProfileService {
  private currentProfile: UserProfile | null = null;

  /**
   * Initialize the service and load user profile
   */
  async initialize(): Promise<void> {
    await this.loadUserProfile();
  }

  /**
   * Check if user has completed initial setup
   */
  async isSetupCompleted(): Promise<boolean> {
    try {
      const completed = await AsyncStorage.getItem(SETUP_COMPLETED_KEY);
      return completed === 'true';
    } catch (error) {
      console.error('[UserProfile] Error checking setup status:', error);
      return false;
    }
  }

  /**
   * Mark setup as completed
   */
  async markSetupCompleted(): Promise<void> {
    try {
      await AsyncStorage.setItem(SETUP_COMPLETED_KEY, 'true');
    } catch (error) {
      console.error('[UserProfile] Error marking setup completed:', error);
    }
  }

  /**
   * Load user profile from storage
   */
  async loadUserProfile(): Promise<UserProfile | null> {
    try {
      const profileJson = await AsyncStorage.getItem(USER_PROFILE_KEY);
      if (profileJson) {
        this.currentProfile = JSON.parse(profileJson);
        return this.currentProfile;
      }
      return null;
    } catch (error) {
      console.error('[UserProfile] Error loading profile:', error);
      return null;
    }
  }

  /**
   * Save user profile to storage
   */
  async saveUserProfile(profile: UserProfile): Promise<void> {
    try {
      this.currentProfile = profile;
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
      console.log('[UserProfile] Profile saved successfully');
    } catch (error) {
      console.error('[UserProfile] Error saving profile:', error);
      throw error;
    }
  }

  /**
   * Get current user profile
   */
  getCurrentProfile(): UserProfile | null {
    return this.currentProfile;
  }

  /**
   * Create default user profile
   */
  createDefaultProfile(): UserProfile {
    return {
      name: '',
      age: 0,
      trustedContacts: [],
      medicalInfo: {
        bloodType: '',
        allergies: [],
        medications: [],
        medicalConditions: [],
        emergencyContactName: '',
        emergencyContactPhone: '',
      },
      customMessage: 'I am in an emergency situation and need immediate help. Please send assistance to my location.',
      language: 'en',
    };
  }

  /**
   * Add a trusted contact
   */
  async addTrustedContact(contact: Omit<TrustedContact, 'id'>): Promise<void> {
    if (!this.currentProfile) {
      throw new Error('No user profile loaded');
    }

    const newContact: TrustedContact = {
      ...contact,
      id: `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    this.currentProfile.trustedContacts.push(newContact);
    await this.saveUserProfile(this.currentProfile);
  }

  /**
   * Remove a trusted contact
   */
  async removeTrustedContact(contactId: string): Promise<void> {
    if (!this.currentProfile) {
      throw new Error('No user profile loaded');
    }

    this.currentProfile.trustedContacts = this.currentProfile.trustedContacts.filter(
      contact => contact.id !== contactId
    );
    await this.saveUserProfile(this.currentProfile);
  }

  /**
   * Update medical information
   */
  async updateMedicalInfo(medicalInfo: MedicalInfo): Promise<void> {
    if (!this.currentProfile) {
      throw new Error('No user profile loaded');
    }

    this.currentProfile.medicalInfo = medicalInfo;
    await this.saveUserProfile(this.currentProfile);
  }

  /**
   * Update custom emergency message
   */
  async updateCustomMessage(message: string): Promise<void> {
    if (!this.currentProfile) {
      throw new Error('No user profile loaded');
    }

    this.currentProfile.customMessage = message;
    await this.saveUserProfile(this.currentProfile);
  }

  /**
   * Get all emergency contacts (trusted + official)
   */
  getAllEmergencyContacts(): { trusted: TrustedContact[], official: OfficialContact[] } {
    return {
      trusted: this.currentProfile?.trustedContacts || [],
      official: OFFICIAL_CONTACTS,
    };
  }

  /**
   * Generate comprehensive emergency alert message
   */
  generateEmergencyMessage(location: { latitude: number; longitude: number }): string {
    if (!this.currentProfile) {
      return `EMERGENCY ALERT: I need immediate help. My location: ${location.latitude}, ${location.longitude}`;
    }

    const { name, customMessage, medicalInfo } = this.currentProfile;
    
    let message = `🚨 EMERGENCY ALERT 🚨\n\n`;
    
    if (name) {
      message += `Name: ${name}\n`;
    }
    
    message += `Location: ${location.latitude}, ${location.longitude}\n`;
    message += `Google Maps: https://maps.google.com/?q=${location.latitude},${location.longitude}\n\n`;
    
    message += `${customMessage}\n\n`;

    // Add medical information if available
    if (medicalInfo.bloodType) {
      message += `🩸 Blood Type: ${medicalInfo.bloodType}\n`;
    }
    
    if (medicalInfo.allergies.length > 0) {
      message += `⚠️ Allergies: ${medicalInfo.allergies.join(', ')}\n`;
    }
    
    if (medicalInfo.medications.length > 0) {
      message += `💊 Medications: ${medicalInfo.medications.join(', ')}\n`;
    }
    
    if (medicalInfo.medicalConditions.length > 0) {
      message += `🏥 Medical Conditions: ${medicalInfo.medicalConditions.join(', ')}\n`;
    }

    if (medicalInfo.emergencyContactName && medicalInfo.emergencyContactPhone) {
      message += `👨‍⚕️ Emergency Contact: ${medicalInfo.emergencyContactName} (${medicalInfo.emergencyContactPhone})\n`;
    }

    message += `\nTime: ${new Date().toLocaleString()}\n`;
    message += `Sent via CHT Safety App`;

    return message;
  }

  /**
   * Get emergency contacts by type
   */
  getContactsByType(type: 'all' | 'trusted' | 'police' | 'hospital' | 'emergency'): Array<TrustedContact | OfficialContact> {
    const contacts: Array<TrustedContact | OfficialContact> = [];

    if (type === 'all' || type === 'trusted') {
      contacts.push(...(this.currentProfile?.trustedContacts || []));
    }

    if (type === 'all' || type === 'police' || type === 'hospital' || type === 'emergency') {
      const officialContacts = OFFICIAL_CONTACTS.filter(contact => {
        if (type === 'all') return true;
        return contact.type === type;
      });
      contacts.push(...officialContacts);
    }

    return contacts;
  }

  /**
   * Get user's preferred language
   */
  getLanguage(): 'en' | 'bn' {
    return this.currentProfile?.language || 'en';
  }

  /**
   * Update user's language preference
   */
  async updateLanguage(language: 'en' | 'bn'): Promise<void> {
    if (!this.currentProfile) {
      throw new Error('No user profile loaded');
    }

    this.currentProfile.language = language;
    await this.saveUserProfile(this.currentProfile);
  }

  /**
   * Validate if profile is complete enough for emergency use
   */
  isProfileComplete(): boolean {
    if (!this.currentProfile) return false;

    const { name, trustedContacts } = this.currentProfile;
    
    // Minimum requirements: name and at least one trusted contact
    return name.length > 0 && trustedContacts.length > 0;
  }

  /**
   * Get profile completion status
   */
  getProfileCompletionStatus(): {
    isComplete: boolean;
    missingFields: string[];
    completionPercentage: number;
  } {
    if (!this.currentProfile) {
      return {
        isComplete: false,
        missingFields: ['Profile not created'],
        completionPercentage: 0,
      };
    }

    const checks = [
      { field: 'name', value: this.currentProfile.name, label: 'Name' },
      { field: 'trustedContacts', value: this.currentProfile.trustedContacts.length > 0, label: 'Trusted Contacts' },
      { field: 'medicalInfo', value: this.currentProfile.medicalInfo.bloodType, label: 'Blood Type' },
      { field: 'customMessage', value: this.currentProfile.customMessage, label: 'Emergency Message' },
    ];

    const missingFields: string[] = [];
    let completedFields = 0;

    checks.forEach(check => {
      if (check.value) {
        completedFields++;
      } else {
        missingFields.push(check.label);
      }
    });

    const completionPercentage = Math.round((completedFields / checks.length) * 100);
    const isComplete = completionPercentage >= 75; // At least 75% complete

    return {
      isComplete,
      missingFields,
      completionPercentage,
    };
  }
}

// Export singleton instance
export const userProfileService = new UserProfileService();

// Export class for testing
export default UserProfileService;
