import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import OnboardingScreen from '../screens/OnboardingScreen';
import SetupScreen from '../screens/SetupScreen';
import MainAppScreen from '../screens/MainAppScreen';
import HomeScreen from '../screens/HomeScreen';
import EmergencyContactsScreen from '../screens/EmergencyContactsScreen';
const FirstAidScreen: any = require('../screens/FirstAidScreen').default;
import { userProfileService } from '../services/UserProfileService';
import ManageTrustedContactsScreen from '../screens/ManageTrustedContactsScreen';
import DummyOfflineMapScreen from '../screens/DummyOfflineMapScreen';
import ConnectedDevicesScreen from '../screens/ConnectedDevicesScreen';
import ChatScreen from '../screens/ChatScreen';
import { LanguageProvider } from '../i18n/i18n';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const [isSetupComplete, setIsSetupComplete] = useState<boolean | null>(null);

  useEffect(() => {
    checkSetupStatus();
  }, []);

  const checkSetupStatus = async () => {
    await userProfileService.initialize();
    const setupComplete = await userProfileService.isSetupCompleted();
    setIsSetupComplete(setupComplete);
  };

  const handleSetupComplete = () => {
    setIsSetupComplete(true);
  };

  if (isSetupComplete === null) {
    // Loading state - you could show a splash screen here
    return null;
  }

  return (
    <LanguageProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={isSetupComplete ? "Home" : "Onboarding"}
          screenOptions={{
            headerStyle: {
              backgroundColor: '#252525', // Match app's header background
            },
            headerTintColor: '#FFD54F', // Match app's accent color
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{
              title: 'Welcome',
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="Setup"
            options={{
              title: 'Setup',
              headerShown: false,
            }}
          >
            {(props) => (
              <SetupScreen 
                {...props} 
                onSetupComplete={handleSetupComplete}
              />
            )}
          </Stack.Screen>
          <Stack.Screen
            name="MainApp"
            component={MainAppScreen}
            options={{
              title: 'CHT Safety',
              headerLeft: () => null, // Disable back button
            }}
          />
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: 'CHT Safety',
              headerShown: false, // Hide header for clean emergency interface
            }}
          />
          <Stack.Screen
            name="EmergencyContacts"
            component={EmergencyContactsScreen}
            options={{
              title: 'Emergency Contacts',
            }}
          />
          <Stack.Screen
            name="OfflineMaps"
            component={DummyOfflineMapScreen}
            options={{
              title: 'Offline Maps',
              headerShown: true, // Show header for navigation context
            }}
          />
          <Stack.Screen
            name="FirstAid"
            component={FirstAidScreen}
            options={{
              title: 'First Aid',
            }}
          />
          <Stack.Screen
            name="ManageTrustedContacts"
            component={ManageTrustedContactsScreen}
            options={{
              title: 'Manage Trusted Contacts and Medical Info',
            }}
          />
          <Stack.Screen
            name="DummyOfflineMap"
            component={DummyOfflineMapScreen}
            options={{
              title: 'Dummy Offline Map',
            }}
          />
          <Stack.Screen
            name="ConnectedDevices"
            component={ConnectedDevicesScreen}
            options={{
              title: 'Connected Devices',
            }}
          />
          <Stack.Screen
            name="Chat"
            component={ChatScreen}
            options={{
              title: 'Offline Chat',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </LanguageProvider>
  );
};

export default AppNavigator;
