import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Vibration,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../i18n/i18n';

interface SOSAlertModalProps {
  visible: boolean;
  onClose: () => void;
  alertId: string;
  location: { latitude: number; longitude: number };
  isSilent: boolean;
  navigation: any;
}

interface AlertStatus {
  sent: boolean;
  delivered: number;
  total: number;
  timestamp: number;
}

const SOSAlertModal: React.FC<SOSAlertModalProps> = ({
  visible,
  onClose,
  alertId,
  location,
  isSilent,
  navigation,
}) => {
  const { t } = useLanguage();
  const [alertStatus, setAlertStatus] = useState<AlertStatus>({
    sent: false,
    delivered: 0,
    total: 2, // Mock trusted contacts count
    timestamp: Date.now(),
  });
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));

  useEffect(() => {
    if (visible) {
      // Simulate alert delivery progress
      setAlertStatus(prev => ({ ...prev, sent: true }));

      // Animate modal entrance
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Simulate delivery progress
      const deliveryTimer = setTimeout(() => {
        setAlertStatus(prev => ({ ...prev, delivered: 1 }));
      }, 1000);

      const deliveryTimer2 = setTimeout(() => {
        setAlertStatus(prev => ({ ...prev, delivered: 2 }));
      }, 2000);

      return () => {
        clearTimeout(deliveryTimer);
        clearTimeout(deliveryTimer2);
      };
    }
  }, [visible, fadeAnim, scaleAnim]);

  const handleEmergencyCall = () => {
    Vibration.vibrate(50);
    const emergencyNumber = '999'; // Bangladesh emergency number
    Linking.openURL(`tel:${emergencyNumber}`).catch(() => {
      Alert.alert('Error', 'Unable to make emergency call');
    });
  };

  const handleViewContacts = () => {
    Vibration.vibrate(30);
    onClose();
    navigation.navigate('EmergencyContacts');
  };

  const handleViewLocation = () => {
    Vibration.vibrate(30);
    onClose();
    navigation.navigate('OfflineMaps');
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatLocation = (lat: number, lng: number) => {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.modalContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons name="warning" size={32} color="#FFD54F" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.title}>{t('sosAlertCreated')}</Text>
              <Text style={styles.subtitle}>
                {isSilent ? 'Silent Alert Sent' : 'Emergency Alert Sent'}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="#999" />
            </TouchableOpacity>
          </View>

          {/* Alert Status */}
          <View style={styles.statusSection}>
            <View style={styles.statusItem}>
              <Ionicons
                name={alertStatus.sent ? "checkmark-circle" : "radio-button-off"}
                size={20}
                color={alertStatus.sent ? "#2196F3" : "#666"}
              />
              <Text style={[styles.statusText, alertStatus.sent && styles.statusTextActive]}>
                Alert Sent
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Ionicons
                name={alertStatus.delivered > 0 ? "checkmark-circle" : "radio-button-off"}
                size={20}
                color={alertStatus.delivered > 0 ? "#2196F3" : "#666"}
              />
              <Text style={[styles.statusText, alertStatus.delivered > 0 && styles.statusTextActive]}>
                Contacts Notified ({alertStatus.delivered}/{alertStatus.total})
              </Text>
            </View>
          </View>

          {/* Location & Time Info */}
          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <Ionicons name="location" size={18} color="#FFD54F" />
              <Text style={styles.infoLabel}>Location:</Text>
              <Text style={styles.infoValue}>{formatLocation(location.latitude, location.longitude)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="time" size={18} color="#FFD54F" />
              <Text style={styles.infoLabel}>Time:</Text>
              <Text style={styles.infoValue}>{formatTime(alertStatus.timestamp)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="key" size={18} color="#FFD54F" />
              <Text style={styles.infoLabel}>Alert ID:</Text>
              <Text style={styles.infoValue}>{alertId.slice(-8).toUpperCase()}</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.actionsSection}>
            <TouchableOpacity style={[styles.actionButton, styles.emergencyButton]} onPress={handleEmergencyCall}>
              <Ionicons name="call" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Call Emergency (999)</Text>
            </TouchableOpacity>

            <View style={styles.secondaryActions}>
              <TouchableOpacity style={[styles.actionButton, styles.secondaryButton]} onPress={handleViewContacts}>
                <Ionicons name="people" size={18} color="#1976D2" />
                <Text style={styles.secondaryButtonText}>Emergency Contacts</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionButton, styles.secondaryButton]} onPress={handleViewLocation}>
                <Ionicons name="map" size={18} color="#FF6F00" />
                <Text style={styles.secondaryButtonText}>View Location</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Stay calm. Help is on the way. Keep your phone charged and stay in a safe location.
            </Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#2A2A2A',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#D32F2F',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: '#FFD54F',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: '500',
  },
  closeButton: {
    padding: 8,
  },
  statusSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusText: {
    color: '#999',
    fontSize: 14,
    marginLeft: 12,
    fontWeight: '500',
  },
  statusTextActive: {
    color: '#2196F3',
  },
  infoSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    color: '#FFD54F',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 12,
    minWidth: 70,
  },
  infoValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  actionsSection: {
    padding: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  emergencyButton: {
    backgroundColor: '#D32F2F',
    shadowColor: '#D32F2F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#333',
    marginHorizontal: 6,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  secondaryButtonText: {
    color: '#FFD54F',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  footerText: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default SOSAlertModal;
