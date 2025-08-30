import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../i18n/i18n';

// Emergency First Aid Data - Prioritized by Urgency
const EMERGENCY_CONDITIONS = [
  {
    id: 'severe-bleeding',
    title: 'Severe Bleeding',
    titleBn: 'গুরুতর রক্তপাত',
    priority: 'critical',
    icon: 'water',
    color: '#D32F2F',
    summary: 'Apply direct pressure immediately',
    summaryBn: 'দ্রুত সরাসরি চাপ প্রয়োগ করুন',
    steps: [
      'Apply firm pressure with clean cloth',
      'Elevate injured area above heart',
      'Call emergency services immediately',
      'Do not remove embedded objects'
    ],
    stepsBn: [
      'পরিষ্কার কাপড় দিয়ে শক্ত চাপ দিন',
      'আহত অংশটি হৃদয়ের উপরে উঁচু করুন',
      'দ্রুত জরুরি সেবা কল করুন',
      'গেঁথে যাওয়া বস্তু বের করবেন না'
    ],
    emergencyContact: true
  },
  {
    id: 'heart-attack',
    title: 'Heart Attack',
    titleBn: 'হার্ট অ্যাটাক',
    priority: 'critical',
    icon: 'heart',
    color: '#D32F2F',
    summary: 'Call emergency services immediately',
    summaryBn: 'দ্রুত জরুরি সেবা কল করুন',
    steps: [
      'Call emergency services (999/112)',
      'Help person sit or lie down',
      'Loosen tight clothing',
      'If unconscious, start CPR if trained',
      'Give aspirin if not allergic'
    ],
    stepsBn: [
      'জরুরি সেবা কল করুন (৯৯৯/১১২)',
      'ব্যক্তিকে বসানো বা শুইয়ে রাখুন',
      'আঁটসাঁট কাপড় খুলে দিন',
      'অজ্ঞান হলে প্রশিক্ষিত হলে CPR শুরু করুন',
      'অ্যালার্জি না থাকলে অ্যাসপিরিন দিন'
    ],
    emergencyContact: true
  },
  {
    id: 'fractures',
    title: 'Broken Bones',
    titleBn: 'হাড় ভাঙ্গা',
    priority: 'urgent',
    icon: 'medical',
    color: '#FF5722',
    summary: 'Immobilize and seek medical help',
    summaryBn: 'স্থির রেখে চিকিৎসা নিন',
    steps: [
      'Support injured area, do not move',
      'Apply ice pack if available',
      'Keep person comfortable',
      'Seek medical attention promptly',
      'Do not attempt to realign bones'
    ],
    stepsBn: [
      'আহত অংশটি সমর্থন করুন, নাড়াবেন না',
      'উপলব্ধ থাকলে আইস প্যাক লাগান',
      'ব্যক্তিকে আরামদায়ক রাখুন',
      'দ্রুত চিকিৎসা নিন',
      'হাড় নিজে ঠিক করার চেষ্টা করবেন না'
    ],
    emergencyContact: false
  },
  {
    id: 'burns',
    title: 'Burns',
    titleBn: 'পোড়া',
    priority: 'urgent',
    icon: 'flame',
    color: '#FF5722',
    summary: 'Cool and protect the area',
    summaryBn: 'অংশটি ঠান্ডা করে রক্ষা করুন',
    steps: [
      'Cool burn under running water 10-20 mins',
      'Remove jewelry and tight clothing',
      'Cover with clean, dry cloth',
      'Do not apply creams or oils',
      'Seek medical help for severe burns'
    ],
    stepsBn: [
      'পোড়া অংশটি ১০-২০ মিনিট পানির নিচে রাখুন',
      'গয়না ও আঁটসাঁট কাপড় খুলে ফেলুন',
      'পরিষ্কার, শুকনো কাপড় দিয়ে ঢেকে দিন',
      'ক্রিম বা তেল লাগাবেন না',
      'গুরুতর পোড়ার জন্য চিকিৎসা নিন'
    ],
    emergencyContact: false
  },
  {
    id: 'snake-bite',
    title: 'Snake Bite',
    titleBn: 'সাপের কামড়',
    priority: 'urgent',
    icon: 'warning',
    color: '#FF5722',
    summary: 'Keep calm and seek immediate help',
    summaryBn: 'শান্ত থাকুন এবং দ্রুত সাহায্য নিন',
    steps: [
      'Keep victim calm and still',
      'Remove jewelry and tight clothing',
      'Clean wound gently with soap and water',
      'Apply loose bandage above bite',
      'Get to nearest hospital immediately',
      'Do not cut wound or apply suction'
    ],
    stepsBn: [
      'ভুক্তভোগীকে শান্ত ও স্থির রাখুন',
      'গয়না ও আঁটসাঁট কাপড় খুলে ফেলুন',
      'ক্ষতটি সাবান ও পানি দিয়ে আলতো পরিষ্কার করুন',
      'কামড়ের উপরে আলগা ব্যান্ডেজ লাগান',
      'দ্রুত নিকটস্থ হাসপাতালে যান',
      'ক্ষত কাটবেন না বা চুষবেন না'
    ],
    emergencyContact: true
  }
];

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'bn', label: 'BN' },
];

const FirstAidScreen: React.FC = () => {
  const { locale, setLocale, t } = useLanguage();
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const handleEmergencyCall = () => {
    Alert.alert(
      locale === 'bn' ? 'জরুরি কল' : 'Emergency Call',
      locale === 'bn' ? 'জরুরি সেবা কল করবেন?' : 'Call emergency services?',
      [
        { text: locale === 'bn' ? 'বাতিল' : 'Cancel', style: 'cancel' },
        { text: locale === 'bn' ? 'কল করুন' : 'Call', onPress: () => {/* Implement actual call */} }
      ]
    );
  };

  const toggleCardExpansion = (cardId: string) => {
    setExpandedCard(expandedCard === cardId ? null : cardId);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#D32F2F';
      case 'urgent': return '#FF5722';
      case 'routine': return '#4CAF50';
      default: return '#666';
    }
  };

  const getPriorityText = (priority: string) => {
    const texts = {
      critical: { en: 'CRITICAL', bn: 'গুরুতর' },
      urgent: { en: 'URGENT', bn: 'জরুরি' },
      routine: { en: 'ROUTINE', bn: 'সাধারণ' }
    };
    return texts[priority as keyof typeof texts][locale];
  };

  return (
    <View style={styles.container}>
      {/* Emergency Notice */}
      <View style={styles.emergencyNotice}>
        <Ionicons name="warning" size={20} color="#FFD54F" />
        <Text style={styles.emergencyText}>
          {locale === 'bn'
            ? 'গুরুতর অবস্থায় দ্রুত জরুরি সেবা কল করুন'
            : 'Call emergency services immediately for severe conditions'
          }
        </Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Emergency Actions */}
        <View style={styles.emergencyActions}>
          <TouchableOpacity style={styles.emergencyButton} onPress={handleEmergencyCall}>
            <Ionicons name="call" size={20} color="#fff" />
            <Text style={styles.emergencyButtonText}>
              {locale === 'bn' ? 'জরুরি কল' : 'Emergency Call'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* First Aid Conditions */}
        {EMERGENCY_CONDITIONS.map((condition) => (
          <TouchableOpacity
            key={condition.id}
            style={[
              styles.conditionCard,
              { borderLeftColor: condition.color, borderLeftWidth: 4 }
            ]}
            onPress={() => toggleCardExpansion(condition.id)}
            activeOpacity={0.9}
          >
            {/* Card Header */}
            <View style={styles.cardHeader}>
              <View style={styles.conditionInfo}>
                <View style={styles.iconContainer}>
                  <Ionicons name={condition.icon as any} size={24} color={condition.color} />
                </View>
                <View style={styles.conditionTitleContainer}>
                  <Text style={styles.conditionTitle}>
                    {locale === 'bn' ? condition.titleBn : condition.title}
                  </Text>
                  <View style={[styles.priorityBadge, { backgroundColor: condition.color }]}>
                    <Text style={styles.priorityText}>
                      {getPriorityText(condition.priority)}
                    </Text>
                  </View>
                </View>
              </View>
              <Ionicons
                name={expandedCard === condition.id ? "chevron-up" : "chevron-down"}
                size={20}
                color="#ccc"
              />
            </View>

            {/* Summary */}
            <Text style={styles.conditionSummary}>
              {locale === 'bn' ? condition.summaryBn : condition.summary}
            </Text>

            {/* Expanded Content */}
            {expandedCard === condition.id && (
              <View style={styles.expandedContent}>
                <Text style={styles.stepsTitle}>
                  {locale === 'bn' ? 'পদক্ষেপ:' : 'Steps:'}
                </Text>
                {(locale === 'bn' ? condition.stepsBn : condition.steps).map((step, index) => (
                  <View key={index} style={styles.stepContainer}>
                    <Text style={styles.stepNumber}>{index + 1}</Text>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}

                {condition.emergencyContact && (
                  <TouchableOpacity style={styles.callButton} onPress={handleEmergencyCall}>
                    <Ionicons name="call" size={16} color="#fff" />
                    <Text style={styles.callButtonText}>
                      {locale === 'bn' ? 'জরুরি সেবা কল করুন' : 'Call Emergency Services'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </TouchableOpacity>
        ))}

        {/* Footer Note */}
        <View style={styles.footer}>
          <Ionicons name="information-circle" size={16} color="#666" />
          <Text style={styles.footerText}>
            {locale === 'bn'
              ? 'এটি প্রাথমিক চিকিৎসার জন্য। গুরুতর অবস্থায় অবশ্যই চিকিৎসকের পরামর্শ নিন।'
              : 'This is for basic first aid. Always seek professional medical help for serious conditions.'
            }
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 50, // Account for status bar
    backgroundColor: '#252525',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#FFD54F',
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 8,
  },
  emergencyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    marginHorizontal: 20,
    marginTop: 4, // Reduced from 8
    marginBottom: 8, // Reduced from 8
    padding: 10, // Reduced from 12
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
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8, // Add small top padding for better content separation
  },
  emergencyActions: {
    marginBottom: 12, // Reduced from 20
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D32F2F',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#D32F2F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  emergencyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  conditionCard: {
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    marginBottom: 8, // Reduced from 12
    padding: 12, // Reduced from 16
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6, // Reduced from 8
  },
  conditionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  conditionTitleContainer: {
    flex: 1,
  },
  conditionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  priorityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  conditionSummary: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 20,
  },
  expandedContent: {
    marginTop: 12, // Reduced from 16
    paddingTop: 12, // Reduced from 16
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  stepsTitle: {
    color: '#FFD54F',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 6, // Reduced from 8
    alignItems: 'flex-start',
  },
  stepNumber: {
    color: '#FFD54F',
    fontSize: 14,
    fontWeight: '700',
    marginRight: 12,
    minWidth: 20,
  },
  stepText: {
    color: '#ddd',
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1976D2',
    padding: 10, // Reduced from 12
    borderRadius: 8,
    marginTop: 12, // Reduced from 16
  },
  callButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252525',
    padding: 12, // Reduced from 16
    borderRadius: 8,
    marginTop: 12, // Reduced from 20
    marginBottom: 20, // Reduced from 30
  },
  footerText: {
    color: '#999',
    fontSize: 12,
    marginLeft: 8,
    lineHeight: 16,
    flex: 1,
  },
});

export default FirstAidScreen;
