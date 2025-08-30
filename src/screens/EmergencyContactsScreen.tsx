import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Linking, ScrollView, Vibration } from 'react-native';
import { OFFICIAL_CONTACTS } from '../types/userTypes';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLanguage } from '../i18n/i18n';

const EmergencyContactsScreen: React.FC<any> = ({ navigation }) => {
  // Use global language context
  const { locale, setLocale, t } = useLanguage();

  const openFirstAid = () => navigation.navigate('FirstAid');
  const openOfflineMaps = () => navigation.navigate('OfflineMaps');

  const handleCall = (phone: string, name: string) => {
    Vibration.vibrate(30);
    const tel = `tel:${phone}`;
    Linking.canOpenURL(tel).then((supported) => {
      if (supported) {
        Linking.openURL(tel);
      } else {
        Alert.alert(
          locale === 'bn' ? 'কল ব্যর্থ' : 'Call failed',
          locale === 'bn' ? `${name} এ কল করা যায়নি` : `Cannot call ${name}`
        );
      }
    });
  };

  const handleCopy = async (phone: string, name: string) => {
    Vibration.vibrate(20);
    await Clipboard.setStringAsync(phone);
    Alert.alert(
      locale === 'bn' ? 'কপি হয়েছে' : 'Copied',
      locale === 'bn' ? `${phone} ক্লিপবোর্ডে কপি হয়েছে` : `${phone} copied to clipboard`
    );
  };

  // Priority-based organization: Emergency → Police → Hospitals → Other services
  const priorityOrder = ['emergency', 'police', 'hospital', 'tourist_police', 'army'];

  const grouped = useMemo(() => {
    const map: Record<string, any[]> = {};
    OFFICIAL_CONTACTS.forEach(c => {
      if (!map[c.type]) map[c.type] = [];
      map[c.type].push(c);
    });
    return map;
  }, []);

  const getPriorityColor = (type: string) => {
    switch (type) {
      case 'emergency': return '#D32F2F'; // Critical red
      case 'police': return '#FF5722'; // Urgent orange
      case 'hospital': return '#4CAF50'; // Routine green
      case 'tourist_police': return '#2196F3'; // Info blue
      case 'army': return '#9C27B0'; // Support purple
      default: return '#666';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'emergency': return 'warning';
      case 'police': return 'shield-checkmark';
      case 'hospital': return 'medical';
      case 'tourist_police': return 'compass';
      case 'army': return 'shield';
      default: return 'call';
    }
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      emergency: { en: 'EMERGENCY SERVICES', bn: 'জরুরি সেবা' },
      police: { en: 'POLICE', bn: 'পুলিশ' },
      hospital: { en: 'HOSPITALS', bn: 'হাসপাতাল' },
      tourist_police: { en: 'TOURIST POLICE', bn: 'পর্যটক পুলিশ' },
      army: { en: 'ARMY', bn: 'সেনাবাহিনী' }
    };
    return labels[type as keyof typeof labels][locale];
  };

  const renderItem = ({ item }: any) => (
    <View style={[styles.contactCard, { borderLeftColor: getPriorityColor(item.type), borderLeftWidth: 4 }]}>
      <View style={styles.cardLeft}>
        <View style={styles.contactHeader}>
          <View style={[styles.typeIcon, { backgroundColor: getPriorityColor(item.type) }]}>
            <Ionicons name={getTypeIcon(item.type) as any} size={16} color="#fff" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactName}>{item.name}</Text>
            <Text style={styles.contactArea}>{item.area}</Text>
          </View>
        </View>
        <Text style={styles.contactPhone}>{item.phoneNumber}</Text>
      </View>
      <View style={styles.cardRight}>
        <TouchableOpacity
          style={[styles.actionButton, styles.callButton]}
          onPress={() => handleCall(item.phoneNumber, item.name)}
          activeOpacity={0.8}
        >
          <Ionicons name="call" size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.copyButton]}
          onPress={() => handleCopy(item.phoneNumber, item.name)}
          activeOpacity={0.8}
        >
          <Ionicons name="copy" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Emergency Notice */}
      <View style={styles.emergencyNotice}>
        <Ionicons name="warning" size={20} color="#FFD54F" />
        <Text style={styles.emergencyText}>
          {locale === 'bn'
            ? 'জরুরি পরিস্থিতিতে দ্রুত যোগাযোগ করুন'
            : 'Contact immediately in emergency situations'
          }
        </Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Priority-based sections */}
        {priorityOrder.map((type) => (
          grouped[type] && (
            <View key={type} style={styles.section}>
              <View style={[styles.sectionHeader, { backgroundColor: getPriorityColor(type) + '20' }]}>
                <Ionicons name={getTypeIcon(type) as any} size={18} color={getPriorityColor(type)} />
                <Text style={[styles.sectionTitle, { color: getPriorityColor(type) }]}>
                  {getTypeLabel(type)}
                </Text>
              </View>
              {grouped[type].map((item: any) => (
                <View key={item.id}>
                  {renderItem({ item })}
                </View>
              ))}
            </View>
          )
        ))}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickAction} onPress={openFirstAid}>
            <View style={[styles.actionIcon, { backgroundColor: '#00838F' }]}>
              <Ionicons name="medkit" size={20} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>
              {locale === 'bn' ? 'প্রাথমিক চিকিৎসা' : 'First Aid'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickAction} onPress={openOfflineMaps}>
            <View style={[styles.actionIcon, { backgroundColor: '#FF6F00' }]}>
              <Ionicons name="map" size={20} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>
              {locale === 'bn' ? 'অফলাইন ম্যাপ' : 'Offline Maps'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer Note */}
        <View style={styles.footer}>
          <Ionicons name="information-circle" size={16} color="#666" />
          <Text style={styles.footerText}>
            {locale === 'bn'
              ? 'সমস্ত নম্বর অফলাইনে উপলব্ধ। জরুরি পরিস্থিতিতে ব্যবহার করুন।'
              : 'All numbers available offline. Use in emergency situations.'
            }
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1E1E' },

  // Emergency Notice
  emergencyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 8,
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD54F',
  },
  emergencyText: {
    color: '#FFD54F',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },

  // Scroll Container
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },

  // Sections
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Contact Cards
  contactCard: {
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  cardLeft: {
    flex: 1,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  contactArea: {
    color: '#FFD54F',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  contactPhone: {
    color: '#FFD54F',
    fontSize: 15,
    fontWeight: '700',
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    padding: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callButton: {
    backgroundColor: '#1976D2',
  },
  copyButton: {
    backgroundColor: '#666',
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  quickAction: {
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    padding: 12,
    borderRadius: 12,
    minWidth: 80,
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  actionLabel: {
    color: '#FFD54F',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Footer
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252525',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    marginBottom: 20,
  },
  footerText: {
    color: '#999',
    fontSize: 12,
    marginLeft: 8,
    lineHeight: 16,
    flex: 1,
  },
});

export default EmergencyContactsScreen;
