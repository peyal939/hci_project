// Simple i18n helper for the prototype
// Color Psychology Scheme (HCI Principles) - Colorblind Accessible:
// - Emergency/SOS: #D32F2F (Red) + ⚠️ - Urgency, danger, stop
// - Communication/Contacts: #1976D2 (Blue) + 📞 - Trust, communication, reliability
// - Medical/Health: #00838F (Teal) + 🏥 - Healing, medical care, cleanliness
// - Navigation/Maps: #FF6F00 (Orange) + 🗺️ - Direction, exploration, adventure
// - Technology/Devices: #7B1FA2 (Purple) + 📱 - Innovation, technology, connectivity
// - Success/Online: #2196F3 (Blue) + ✅ - Safety, success, go (changed from green for accessibility)
// - Error/Offline: #FF5722 (Orange-Red) + ❌ - Warning, caution
// - Attention/Warning: #FFD54F (Amber) + ⚡ - Alert, instruction, guidance
// - Neutral/Background: #1E1E1E, #2A2A2A (Dark grays) - Calm, professional
// Accessibility: Meets WCAG AA standards, distinguishable for colorblind users
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Locale = 'en' | 'bn';

const TRANSLATIONS: Record<Locale, Record<string, string>> = {
  en: {
    network: 'Network',
    online: 'Online',
    offline: 'Offline',
    meshShort: 'Mesh',
    silentMode: 'Silent Alert',
    holdToSend: 'Hold for 3 seconds to send SOS',
    holdToSendActivating: 'Hold to send SOS...',
    sos: 'SOS',
    sosAlertCreated: 'SOS Alert Created',
    ok: 'OK',
    viewNetworkStatus: 'View Network Status',
    meshNetworkStatusTitle: 'Mesh Network Status',
    recentAlertsNo: 'No alerts yet',
    emergencyContacts: 'Emergency Contacts',
    firstAid: 'First Aid',
    offlineMapsHeader: 'Offline Maps (Hill Tracts)',
    mapsParagraph: 'This screen will host downloadable map tiles and safety layers for the Hill Tracts region.',
    bullet1: 'Provide downloadable map regions (Rangamati, Bandarban, Khagrachari)',
    bullet2: 'Display safety POIs: checkpoints, hospitals, water sources, villages',
    bullet3: 'Allow offline search and simple routing to nearest safe points',
    simulatedBadge: 'SIMULATED DEMO',
    profile: 'Profile',
    profileSub: 'Manage trusted contacts & medical info',
    devices: 'Devices',
    chat: 'Chat',
    holdFor: 'Hold for',
    emergencyStatus: 'Emergency Status',
    quickActions: 'Quick Actions',
    moreOptions: 'More Options',
  },
  bn: {
    network: 'নেটওয়ার্ক',
    online: 'অনলাইন',
    offline: 'অফলাইন',
    meshShort: 'মেশ',
    silentMode: 'নীরব সতর্কতা',
    holdToSend: 'SOS পাঠাতে ৩ সেকেন্ড ধরে ধরুন',
    holdToSendActivating: 'SOS পাঠানোর জন্য ধরে রেখেছেন...',
    sos: 'সাহায্য',
    sosAlertCreated: 'এসওএস সতর্কতা তৈরি হয়েছে',
    ok: 'ঠিক আছে',
    viewNetworkStatus: 'নেটওয়ার্ক স্থিতি দেখুন',
    meshNetworkStatusTitle: 'মেশ নেটওয়ার্ক স্থিতি',
    recentAlertsNo: 'কোন সতর্কতা নেই',
    emergencyContacts: 'জরুরি যোগাযোগসমূহ',
    firstAid: 'প্রাথমিক চিকিৎসা',
    offlineMapsHeader: 'অফলাইন মানচিত্র (হিল ট্রাক্স)',
    mapsParagraph: 'এই স্ক্রীনে হিল ট্রাক্স অঞ্চলের ডাউনলোডযোগ্য মানচিত্র টাইল এবং নিরাপত্তা স্তর থাকবে।',
    bullet1: 'ডাউনলোডযোগ্য মানচিত্র অঞ্চল প্রদান করুন (রাঙামাটি, বান্দরবান, খাগড়াছড়ি)',
    bullet2: 'নিরাপত্তা স্থানসমূহ দেখান: চেকপয়েন্ট, হাসপাতাল, পানি উৎস, গ্রাম',
    bullet3: 'অফলাইনে অনুসন্ধান এবং নিকটতম নিরাপদ স্থানে সহজ রুটিং অনুমতি দিন',
    simulatedBadge: 'ডেমো - সিমুলেটেড',
    profile: 'প্রোফাইল',
    profileSub: 'বিশ্বস্ত যোগাযোগ এবং চিকিৎসা তথ্য পরিচালনা করুন',
    devices: 'ডিভাইস',
    chat: 'চ্যাট',
    holdFor: 'ধরে রাখুন',
    emergencyStatus: 'জরুরি অবস্থা',
    quickActions: 'দ্রুত ক্রিয়াকলাপ',
    moreOptions: 'আরও বিকল্প',
  },
};

// Legacy functions for backward compatibility
let currentLocale: Locale = 'en';
const listeners = new Set<() => void>();

export function t(key: string): string {
  const dict = TRANSLATIONS[currentLocale] || TRANSLATIONS.en;
  return dict[key] ?? key;
}

export function setLocale(locale: Locale) {
  if (locale === currentLocale) return;
  if (!TRANSLATIONS[locale]) return;
  currentLocale = locale;
  listeners.forEach((cb) => {
    try { cb(); } catch (e) { /* ignore */ }
  });
}

export function getLocale(): Locale {
  return currentLocale;
}

export function onLocaleChange(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

// React Context for global language state
interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>('en');

  const setLocale = (newLocale: Locale) => {
    if (newLocale !== locale && TRANSLATIONS[newLocale]) {
      setLocaleState(newLocale);
    }
  };

  const t = (key: string): string => {
    const dict = TRANSLATIONS[locale] || TRANSLATIONS.en;
    return dict[key] ?? key;
  };

  const contextValue: LanguageContextType = {
    locale,
    setLocale,
    t,
  };

  return React.createElement(
    LanguageContext.Provider,
    { value: contextValue },
    children
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default { t, setLocale, getLocale, onLocaleChange, LanguageProvider, useLanguage };
