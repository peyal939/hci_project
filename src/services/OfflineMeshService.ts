import AsyncStorage from '@react-native-async-storage/async-storage';
import { userProfileService } from './UserProfileService';

/**
 * Interface defining the structure of an alert message in the mesh network
 */
export interface AlertMessage {
  id: string;
  location: {
    latitude: number;
    longitude: number;
  };
  timestamp: number;
  status: 'queued' | 'relaying' | 'delivered';
  message: string; // Comprehensive emergency message
  recipients: {
    trusted: string[]; // Contact IDs
    official: string[]; // Official contact IDs
  };
  isSilent: boolean;
}

/**
 * Configuration constants for the mesh network simulation
 */
const MESH_CONFIG = {
  SIMULATION_INTERVAL: 10000, // 10 seconds
  DEVICE_DISCOVERY_CHANCE: 0.3, // 30% chance of finding a nearby device
  RELAY_SUCCESS_CHANCE: 0.2, // 20% chance of successful relay to network
  MAX_RELAY_ATTEMPTS: 5, // Maximum number of relay attempts before giving up
} as const;

/**
 * Storage key for persisting alert messages
 */
const STORAGE_KEY = 'offline_mesh_alerts';

/**
 * OfflineMeshService - Simulates Bluetooth mesh networking for emergency alerts
 * 
 * This service mimics the behavior of a decentralized mesh network where devices
 * can relay emergency messages through Bluetooth connections even when cellular
 * networks are unavailable. In a real implementation, this would use actual
 * Bluetooth Low Energy (BLE) or Wi-Fi Direct protocols.
 */
class OfflineMeshService {
  private simulationInterval: NodeJS.Timeout | null = null;
  private isSimulationRunning: boolean = false;
  private alertListeners: Array<(alerts: AlertMessage[]) => void> = [];

  /**
   * Creates a new SOS alert and queues it for mesh network transmission
   * 
   * @param location - GPS coordinates of the emergency
   * @param isSilent - Whether this is a silent alert
   * @returns Promise<string> - The unique ID of the created alert
   */
  async createSOSAlert(location: { latitude: number; longitude: number }, isSilent: boolean = false): Promise<string> {
    try {
      // Generate unique ID using timestamp and random string
      const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Generate comprehensive emergency message
      const emergencyMessage = userProfileService.generateEmergencyMessage(location);
      
      // Get all emergency contacts
      const contacts = userProfileService.getAllEmergencyContacts();
      
      // Create the alert message object
      const alertMessage: AlertMessage = {
        id: alertId,
        location,
        timestamp: Date.now(),
        status: 'queued',
        message: emergencyMessage,
        recipients: {
          trusted: contacts.trusted.map(c => c.id),
          official: contacts.official.map(c => c.id),
        },
        isSilent,
      };

      // Retrieve existing alerts from storage
      const existingAlerts = await this.getAlerts();
      
      // Add new alert to the queue
      const updatedAlerts = [...existingAlerts, alertMessage];
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAlerts));
      
      console.log(`[MeshService] SOS Alert created: ${alertId} at location (${location.latitude}, ${location.longitude})`);
      console.log(`[MeshService] Recipients: ${contacts.trusted.length} trusted + ${contacts.official.length} official contacts`);
      
      // Notify listeners about the new alert
      this.notifyListeners(updatedAlerts);
      
      return alertId;
    } catch (error) {
      console.error('[MeshService] Error creating SOS alert:', error);
      throw new Error('Failed to create SOS alert');
    }
  }

  /**
   * Starts the mesh network simulation
   * 
   * This function begins the periodic simulation of device discovery and message relaying.
   * It runs every 10 seconds and simulates:
   * 1. Finding nearby devices through Bluetooth scanning
   * 2. Relaying queued messages to discovered devices
   * 3. Delivering relayed messages when a device with network access is found
   */
  async startSimulation(): Promise<void> {
    if (this.isSimulationRunning) {
      console.log('[MeshService] Simulation is already running');
      return;
    }

    this.isSimulationRunning = true;
    console.log('[MeshService] Starting mesh network simulation...');

    this.simulationInterval = setInterval(async () => {
      try {
        await this.simulateNetworkActivity();
      } catch (error) {
        console.error('[MeshService] Error during simulation cycle:', error);
      }
    }, MESH_CONFIG.SIMULATION_INTERVAL);
  }

  /**
   * Stops the mesh network simulation
   */
  stopSimulation(): void {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
    this.isSimulationRunning = false;
    console.log('[MeshService] Mesh network simulation stopped');
  }

  /**
   * Core simulation logic that runs every interval
   * 
   * This function simulates the mesh network behavior:
   * 1. Scans for nearby Bluetooth devices
   * 2. Attempts to relay queued messages
   * 3. Simulates successful delivery when network access is available
   */
  private async simulateNetworkActivity(): Promise<void> {
    const alerts = await this.getAlerts();
    let alertsUpdated = false;

    // Simulate device discovery - in real implementation, this would be BLE scanning
    const deviceFound = Math.random() < MESH_CONFIG.DEVICE_DISCOVERY_CHANCE;
    
    if (deviceFound) {
      console.log('[MeshService] 📡 Nearby device discovered via Bluetooth');
    }

    for (const alert of alerts) {
      switch (alert.status) {
        case 'queued':
          // Try to relay queued messages when a device is found
          if (deviceFound) {
            alert.status = 'relaying';
            alertsUpdated = true;
            console.log(`[MeshService] 📤 Alert ${alert.id} started relaying to nearby device`);
          }
          break;

        case 'relaying':
          // Simulate successful delivery to a device with network access
          const deliverySuccess = Math.random() < MESH_CONFIG.RELAY_SUCCESS_CHANCE;
          if (deliverySuccess) {
            alert.status = 'delivered';
            alertsUpdated = true;
            console.log(`[MeshService] ✅ Alert ${alert.id} successfully delivered to emergency services!`);
          } else {
            // In a real implementation, we might track relay attempts and timeout
            console.log(`[MeshService] 🔄 Alert ${alert.id} still searching for network access...`);
          }
          break;

        case 'delivered':
          // No action needed for delivered messages
          break;
      }
    }

    // Save updates if any alerts changed status
    if (alertsUpdated) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
      this.notifyListeners(alerts);
    }
  }

  /**
   * Retrieves all alert messages from AsyncStorage
   * 
   * @returns Promise<AlertMessage[]> - Array of all stored alert messages
   */
  async getAlerts(): Promise<AlertMessage[]> {
    try {
      const alertsJson = await AsyncStorage.getItem(STORAGE_KEY);
      
      if (alertsJson === null) {
        return [];
      }

      const alerts: AlertMessage[] = JSON.parse(alertsJson);
      return alerts;
    } catch (error) {
      console.error('[MeshService] Error retrieving alerts:', error);
      return [];
    }
  }

  /**
   * Gets statistics about the current mesh network state
   * 
   * @returns Promise<object> - Statistics about queued, relaying, and delivered messages
   */
  async getNetworkStats(): Promise<{
    total: number;
    queued: number;
    relaying: number;
    delivered: number;
  }> {
    const alerts = await this.getAlerts();
    
    return {
      total: alerts.length,
      queued: alerts.filter(alert => alert.status === 'queued').length,
      relaying: alerts.filter(alert => alert.status === 'relaying').length,
      delivered: alerts.filter(alert => alert.status === 'delivered').length,
    };
  }

  /**
   * Clears all stored alert messages (for testing/debugging)
   */
  async clearAllAlerts(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      console.log('[MeshService] All alerts cleared from storage');
      this.notifyListeners([]);
    } catch (error) {
      console.error('[MeshService] Error clearing alerts:', error);
    }
  }

  /**
   * Adds a listener for alert updates
   * 
   * @param listener - Callback function that receives updated alerts array
   */
  addAlertListener(listener: (alerts: AlertMessage[]) => void): void {
    this.alertListeners.push(listener);
  }

  /**
   * Removes an alert listener
   * 
   * @param listener - The listener function to remove
   */
  removeAlertListener(listener: (alerts: AlertMessage[]) => void): void {
    this.alertListeners = this.alertListeners.filter(l => l !== listener);
  }

  /**
   * Notifies all registered listeners about alert updates
   * 
   * @param alerts - Current alerts array
   */
  private notifyListeners(alerts: AlertMessage[]): void {
    this.alertListeners.forEach(listener => {
      try {
        listener(alerts);
      } catch (error) {
        console.error('[MeshService] Error notifying listener:', error);
      }
    });
  }

  /**
   * Gets the current simulation status
   * 
   * @returns boolean - Whether the simulation is currently running
   */
  isRunning(): boolean {
    return this.isSimulationRunning;
  }

  /**
   * Simulates finding a device with direct network access (for testing)
   * This would represent finding someone with cellular signal or WiFi
   */
  async simulateNetworkAccess(): Promise<void> {
    const alerts = await this.getAlerts();
    let alertsUpdated = false;

    // Find the oldest relaying message and mark it as delivered
    const relayingAlert = alerts.find(alert => alert.status === 'relaying');
    if (relayingAlert) {
      relayingAlert.status = 'delivered';
      alertsUpdated = true;
      console.log(`[MeshService] 🌐 Network access found! Alert ${relayingAlert.id} delivered immediately`);
    }

    if (alertsUpdated) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
      this.notifyListeners(alerts);
    }
  }
}

// Export a singleton instance
export const meshService = new OfflineMeshService();

// Export the class for testing purposes
export default OfflineMeshService;
