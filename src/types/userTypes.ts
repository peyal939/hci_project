export interface TrustedContact {
  id: string;
  name: string;
  phoneNumber: string;
  relationship: string; // Family, Friend, etc.
  isPrimary: boolean;
}

export interface MedicalInfo {
  bloodType: string;
  allergies: string[];
  medications: string[];
  medicalConditions: string[];
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export interface UserProfile {
  name: string;
  age: number;
  trustedContacts: TrustedContact[];
  medicalInfo: MedicalInfo;
  customMessage: string;
  language: 'en' | 'bn';
}

export interface OfficialContact {
  id: string;
  name: string;
  phoneNumber: string;
  type: 'police' | 'hospital' | 'tourist_police' | 'army' | 'emergency';
  location: {
    latitude: number;
    longitude: number;
  };
  area: string; // Which Hill Tracts area they serve
}

// Pre-loaded official contacts for Chittagong Hill Tracts
export const OFFICIAL_CONTACTS: OfficialContact[] = [
  {
    id: 'police_rangamati',
    name: 'Rangamati Police Station',
    phoneNumber: '+880-351-62340',
    type: 'police',
    location: { latitude: 22.6533, longitude: 92.1753 },
    area: 'Rangamati'
  },
  {
    id: 'police_bandarban',
    name: 'Bandarban Police Station', 
    phoneNumber: '+880-361-62221',
    type: 'police',
    location: { latitude: 22.1953, longitude: 92.2183 },
    area: 'Bandarban'
  },
  {
    id: 'police_khagrachari',
    name: 'Khagrachari Police Station',
    phoneNumber: '+880-371-61298',
    type: 'police',
    location: { latitude: 23.1193, longitude: 91.9840 },
    area: 'Khagrachari'
  },
  {
    id: 'hospital_rangamati',
    name: 'Rangamati General Hospital',
    phoneNumber: '+880-351-62259',
    type: 'hospital',
    location: { latitude: 22.6421, longitude: 92.1815 },
    area: 'Rangamati'
  },
  {
    id: 'hospital_bandarban',
    name: 'Bandarban District Hospital',
    phoneNumber: '+880-361-62300',
    type: 'hospital',
    location: { latitude: 22.1965, longitude: 92.2201 },
    area: 'Bandarban'
  },
  {
    id: 'tourist_police_cht',
    name: 'CHT Tourist Police',
    phoneNumber: '+880-1769-692050',
    type: 'tourist_police',
    location: { latitude: 22.6533, longitude: 92.1753 },
    area: 'All Hill Tracts'
  },
  {
    id: 'army_rangamati',
    name: 'Bangladesh Army - Rangamati',
    phoneNumber: '+880-351-62115',
    type: 'army',
    location: { latitude: 22.6398, longitude: 92.1801 },
    area: 'Rangamati'
  },
  {
    id: 'emergency_999',
    name: 'National Emergency Service',
    phoneNumber: '999',
    type: 'emergency',
    location: { latitude: 23.8103, longitude: 90.4125 }, // Dhaka-based but national
    area: 'National'
  }
];

export interface SafetyAlert {
  type: 'weather' | 'landslide' | 'flood' | 'security';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  affectedAreas: string[];
  timestamp: number;
  expiresAt: number;
}

export interface EmergencyResource {
  id: string;
  title: string;
  category: 'first_aid' | 'survival' | 'navigation' | 'communication';
  content: string;
  images?: string[];
  language: 'en' | 'bn';
}
