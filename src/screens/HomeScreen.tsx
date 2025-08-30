import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Animated,
  Vibration,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { meshService, AlertMessage } from '../services/OfflineMeshService';
import { userProfileService } from '../services/UserProfileService';
import { useLanguage } from '../i18n/i18n';
import SOSAlertModal from '../components/SOSAlertModal';

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'bn', label: 'BN' },
];

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [isNetworkOnline, setIsNetworkOnline] = useState(true);
  const [isSilentMode, setIsSilentMode] = useState(false);
  const [isSOSActivating, setIsSOSActivating] = useState(false);
  const [meshStats, setMeshStats] = useState<{ total: number; queued: number; relaying: number; delivered: number }>({ total: 0, queued: 0, relaying: 0, delivered: 0 });
  const [meshAlerts, setMeshAlerts] = useState<AlertMessage[]>([]);
  const [countdown, setCountdown] = useState<number>(3);
  const [isLangButtonPressed, setIsLangButtonPressed] = useState(false);
  const [sosModalVisible, setSosModalVisible] = useState(false);
  const [currentAlertData, setCurrentAlertData] = useState<{
    alertId: string;
    location: { latitude: number; longitude: number };
  } | null>(null);

  // Use global language context
  const { locale, setLocale, t } = useLanguage();

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const sosButtonOpacity = useRef(new Animated.Value(1)).current;
  const langButtonScale = useRef(new Animated.Value(1)).current;
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const LONG_PRESS_DURATION = 3000;

  useEffect(() => {
    loadSilentModeState();
    initializeMeshService();
    // No need for locale change listener - using global context
  }, []);

  const initializeMeshService = async () => {
    await userProfileService.initialize();
    meshService.addAlertListener(handleMeshAlertsUpdate);
    await meshService.startSimulation();
    await updateMeshData();
  };

  const handleMeshAlertsUpdate = (alerts: AlertMessage[]) => {
    setMeshAlerts(alerts);
    updateMeshStats();
  };

  const updateMeshData = async () => {
    setMeshAlerts(await meshService.getAlerts());
    setMeshStats(await meshService.getNetworkStats());
  };

  const updateMeshStats = async () => {
    setMeshStats(await meshService.getNetworkStats());
  };

  const loadSilentModeState = async () => {
    try {
      const savedState = await AsyncStorage.getItem('silentMode');
      if (savedState !== null) setIsSilentMode(JSON.parse(savedState));
    } catch {}
  };

  const saveSilentModeState = async (value: boolean) => {
    try {
      await AsyncStorage.setItem('silentMode', JSON.stringify(value));
    } catch {}
  };

  const handleSilentModeToggle = (value: boolean) => {
    setIsSilentMode(value);
    saveSilentModeState(value);
    Vibration.vibrate(50);
  };

  const handleQuickActionPress = (action: string) => {
    Vibration.vibrate(30);
    // Add haptic feedback for quick actions
  };

  const handleLanguageSwitch = () => {
    // Animate button press
    Animated.sequence([
      Animated.timing(langButtonScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(langButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Switch language globally
    setLocale(locale === 'en' ? 'bn' : 'en');
    Vibration.vibrate(20); // Subtle haptic feedback
  };

  const startSOSActivation = () => {
    setIsSOSActivating(true);
    setCountdown(3);
    let tick = 3;
    const interval = setInterval(() => {
      tick -= 1;
      setCountdown(tick);
      if (tick <= 0) {
        clearInterval(interval);
      }
    }, 1000);
    longPressTimer.current = setTimeout(() => {
      clearInterval(interval);
      triggerSOS();
    }, LONG_PRESS_DURATION) as unknown as NodeJS.Timeout;
    Vibration.vibrate(100);
  };

  const cancelSOSActivation = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setIsSOSActivating(false);
    setCountdown(3);
  };

  const triggerSOS = async () => {
    setIsSOSActivating(false);
    scaleAnim.setValue(1);
    Vibration.vibrate([100, 50, 100, 50, 200]);
    if (!isSilentMode) {
      Animated.sequence([
        Animated.timing(sosButtonOpacity, {
          toValue: 0.3,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(sosButtonOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
    try {
      // Create SOS alert using mesh service with mock location
      const mockLocation = {
        latitude: 40.7128 + (Math.random() - 0.5) * 0.01,
        longitude: -74.0060 + (Math.random() - 0.5) * 0.01,
      };
      const alertId = await meshService.createSOSAlert(mockLocation, isSilentMode);

      // Store alert data for the modal
      setCurrentAlertData({
        alertId,
        location: mockLocation,
      });

      // Send SOS message to trusted contacts (dummy implementation)
      const sosMessage = `SOS Message Sent!\n\nLatitude: ${mockLocation.latitude.toFixed(5)}\nLongitude: ${mockLocation.longitude.toFixed(5)}\nMessage: Emergency! Please help.\nAlert ID: ${alertId.slice(-8)}`;
      // Dummy: Loop through trusted contacts and "send" message
      const trustedContacts = [
        { id: '1', name: 'Alice', phone: '+880123456789' },
        { id: '2', name: 'Bob', phone: '+880987654321' },
      ];
      trustedContacts.forEach(contact => {
        // Replace with SMS or call API in real app
        console.log(`Sending SOS to ${contact.name} (${contact.phone}): ${sosMessage}`);
      });

      // Show the SOS alert modal instead of basic alert
      setSosModalVisible(true);
    } catch {
      Alert.alert('Alert Failed', 'Failed to create SOS alert. Please try again.', [{ text: t('ok') }]);
    }
  };

  const showNetworkStatus = () => {
    const statusMessage = `Mesh Network Status:\n\nTotal Alerts: ${meshStats.total}\nQueued: ${meshStats.queued}\nRelaying: ${meshStats.relaying}\nDelivered: ${meshStats.delivered}`;
    Alert.alert(t('meshNetworkStatusTitle'), statusMessage, [
      { text: 'Clear All Alerts', onPress: clearAllAlerts, style: 'destructive' },
      { text: t('ok') }
    ]);
  };

  const clearAllAlerts = async () => {
    await meshService.clearAllAlerts();
    await updateMeshData();
  };

  return (
    <View style={styles.container}>
      {/* Emergency Status Bar - Always Visible */}
      <View style={styles.emergencyStatusBar}>
        <View style={styles.statusIndicator}>
          <View style={[styles.statusDot, { backgroundColor: isNetworkOnline ? '#2196F3' : '#FF5722' }]} />
          <Text style={styles.statusText}>
            {isNetworkOnline ? t('online') : t('offline')}
          </Text>
        </View>
        <View style={styles.meshIndicator}>
          <Ionicons name="radio" size={12} color="#555" />
          <Text style={styles.meshText}>{meshStats.delivered}</Text>
        </View>
        <Animated.View style={{ transform: [{ scale: langButtonScale }] }}>
          <TouchableOpacity 
            style={[styles.langButtonSmall, isLangButtonPressed && styles.langButtonPressed]} 
            onPress={handleLanguageSwitch}
            onPressIn={() => setIsLangButtonPressed(true)}
            onPressOut={() => setIsLangButtonPressed(false)}
            activeOpacity={0.8}
          >
            <Text style={styles.langTextSmall}>{locale === 'en' ? 'BN' : 'EN'}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Primary Emergency Action - Most Prominent */}
      <View style={styles.primaryAction}>
        <Animated.View style={[styles.sosButtonContainer]}>
          <TouchableOpacity
            style={[styles.sosButton, isSOSActivating && styles.sosButtonActive]}
            onPressIn={startSOSActivation}
            onPressOut={cancelSOSActivation}
            activeOpacity={0.9}
          >
            <Ionicons name="radio" size={48} color="#fff" />
            <Text style={styles.sosText}>{t('sos')}</Text>
          </TouchableOpacity>
        </Animated.View>
        <Text style={styles.sosInstruction}>
          {isSOSActivating
            ? `${t('holdFor')} ${countdown}...`
            : t('holdToSend')
          }
        </Text>
      </View>

      {/* Quick Actions Grid - Secondary Priority */}
      <View style={styles.quickActions}>
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.quickAction} onPress={() => { handleQuickActionPress('contacts'); navigation.navigate('EmergencyContacts'); }}>
            <View style={[styles.actionIcon, { backgroundColor: '#1976D2' }]}>
              <Ionicons name="call" size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>{t('emergencyContacts')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickAction} onPress={() => { handleQuickActionPress('firstAid'); navigation.navigate('FirstAid'); }}>
            <View style={[styles.actionIcon, { backgroundColor: '#00838F' }]}>
              <Ionicons name="medkit" size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>{t('firstAid')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.quickAction} onPress={() => { handleQuickActionPress('maps'); navigation.navigate('OfflineMaps'); }}>
            <View style={[styles.actionIcon, { backgroundColor: '#FF6F00' }]}>
              <Ionicons name="map" size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>{t('offlineMapsHeader')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickAction} onPress={() => { handleQuickActionPress('devices'); navigation.navigate('ConnectedDevices'); }}>
            <View style={[styles.actionIcon, { backgroundColor: '#7B1FA2' }]}>
              <Ionicons name="bluetooth" size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>{t('devices')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tertiary Actions - Less Critical */}
      <View style={styles.tertiaryActions}>
        <TouchableOpacity style={styles.tertiaryAction} onPress={() => { handleQuickActionPress('chat'); navigation.navigate('Chat'); }}>
          <Ionicons name="chatbubble-ellipses" size={18} color="#1976D2" />
          <Text style={styles.tertiaryLabel}>{t('chat')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tertiaryAction} onPress={() => { handleQuickActionPress('profile'); navigation.navigate('ManageTrustedContacts'); }}>
          <Ionicons name="settings" size={18} color="#666" />
          <Text style={styles.tertiaryLabel}>{t('profile')}</Text>
        </TouchableOpacity>
      </View>

      {/* Silent Mode Toggle - Contextual */}
      <View style={styles.silentModeContainer}>
        <View style={styles.silentModeIndicator}>
          <Ionicons
            name={isSilentMode ? "volume-mute" : "volume-high"}
            size={16}
            color={isSilentMode ? "#FF5722" : "#2196F3"}
          />
          <Text style={styles.silentModeText}>
            {isSilentMode ? t('silentMode') + ' ON' : t('silentMode') + ' OFF'}
          </Text>
        </View>
        <Switch
          value={isSilentMode}
          onValueChange={handleSilentModeToggle}
          trackColor={{ false: '#767577', true: '#FF5722' }}
          thumbColor={isSilentMode ? '#fff' : '#f4f3f4'}
        />
      </View>

      {/* SOS Alert Modal */}
      {currentAlertData && (
        <SOSAlertModal
          visible={sosModalVisible}
          onClose={() => setSosModalVisible(false)}
          alertId={currentAlertData.alertId}
          location={currentAlertData.location}
          isSilent={isSilentMode}
          navigation={navigation}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    paddingTop: 32,
    paddingHorizontal: 16,
  },

  // Emergency Status Bar - Integrated with Background
  emergencyStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E1E1E', // Match main container background
    paddingHorizontal: 16,
    paddingVertical: 8, // Reduced padding for seamless integration
    marginBottom: 16, // Increased margin for better separation from content
    // Removed borderRadius and marginHorizontal to eliminate card appearance
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 5, // Even smaller
    height: 5, // Even smaller
    borderRadius: 2.5,
    marginRight: 6,
  },
  statusText: {
    color: '#999', // Very subtle gray
    fontSize: 12, // Smaller
    fontWeight: '400', // Normal weight
  },
  meshIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  meshText: {
    color: '#777', // Very subtle
    fontSize: 12, // Smaller
    fontWeight: '400', // Normal weight
    marginLeft: 4,
  },
  langButtonSmall: {
    paddingHorizontal: 12, // More padding for better touch target
    paddingVertical: 6,
    backgroundColor: '#333', // Subtle but visible background
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#555', // Subtle border for definition
  },
  langButtonPressed: {
    backgroundColor: '#444', // Darker when pressed
    borderColor: '#777', // Brighter border when pressed
  },
  langTextSmall: {
    color: '#FFD54F', // Bright color to indicate interactivity
    fontSize: 11,
    fontWeight: '600', // Bolder for better visibility
  },

  // Primary Emergency Action
  primaryAction: {
    alignItems: 'center',
    marginBottom: 30,
  },
  sosButtonContainer: {
    marginBottom: 12,
  },
  sosButton: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#D32F2F',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#B71C1C',
    shadowColor: '#D32F2F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 12,
  },
  sosButtonActive: {
    backgroundColor: '#F44336',
    borderColor: '#FF7961',
    transform: [{ scale: 1.1 }],
  },
  sosText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  sosInstruction: {
    fontSize: 14,
    color: '#FFD54F',
    textAlign: 'center',
    fontWeight: '600',
  },

  // Quick Actions Grid
  quickActions: {
    marginBottom: 24,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 6,
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Tertiary Actions - Centered for Better HCI
  tertiaryActions: {
    flexDirection: 'row',
    justifyContent: 'center', // Center the buttons together
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 20, // Add horizontal padding for better spacing
  },
  tertiaryAction: {
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    padding: 14, // Slightly more padding for better touch targets
    borderRadius: 12,
    minWidth: 85, // Slightly wider for better proportions
    marginHorizontal: 12, // Consistent spacing between buttons
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2, // Subtle shadow for depth
  },
  tertiaryLabel: {
    color: '#FFD54F',
    fontSize: 11,
    fontWeight: '600', // Slightly bolder for better readability
    marginTop: 4,
    textAlign: 'center',
  },

  // Silent Mode
  silentModeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    padding: 16,
    borderRadius: 12,
  },
  silentModeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  silentModeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default HomeScreen;
