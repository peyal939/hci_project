# Nirapotta - CHT Safety App

A comprehensive safety and emergency response mobile application designed specifically for the Chittagong Hill Tracts (CHT) region. Built with React Native and Expo, this app provides offline-first emergency communication and safety features for users in remote areas with limited connectivity.

> **⚠️ Note: This is a prototype version** - This application is currently in development .

## 🌟 Features

### 🚨 Emergency SOS System
- **One-Touch SOS Alert**: Hold the SOS button for 3 seconds to send emergency alerts
- **Location Sharing**: Automatically shares GPS coordinates with trusted contacts
- **Silent Mode**: Discreet emergency activation without visual/audio feedback
- **Mesh Network Integration**: Works offline using peer-to-peer mesh networking

### 📞 Emergency Contacts Management
- **Trusted Contacts**: Store and manage emergency contact information
- **Quick Dial**: Direct access to emergency services and trusted contacts
- **Medical Information**: Store personal medical details for emergency responders

### 🏥 First Aid Guide
- **Offline Access**: Comprehensive first aid instructions available without internet
- **Visual Guides**: Step-by-step procedures with illustrations
- **Emergency Protocols**: Region-specific emergency response guidelines

### 🗺️ Offline Maps
- **Pre-downloaded Maps**: Access maps of CHT region without internet connection
- **Location Tracking**: GPS-based navigation and location sharing
- **Emergency Routes**: Pre-planned safe routes and emergency meeting points

### 💬 Offline Communication
- **Mesh Chat**: Peer-to-peer messaging when cellular networks are unavailable
- **Group Communication**: Coordinate with nearby users during emergencies
- **Message Queue**: Automatic retry and delivery when connectivity returns

### 🔗 Connected Devices
- **Bluetooth Integration**: Connect with nearby safety devices
- **Device Monitoring**: Track connected emergency equipment status
- **Automated Alerts**: Receive notifications from connected safety devices

### 🌐 Multi-language Support
- **English & Bengali**: Full localization support
- **Regional Dialects**: Support for local languages and dialects
- **Accessible UI**: Designed for users with varying literacy levels


## 🛠️ Installation

```bash
npm install expo
npx expo start
```

This will install Expo CLI and start the development server.

## 📖 Usage

### First Time Setup
1. Launch the app
2. Complete the onboarding process
3. Set up your emergency contacts
4. Configure personal medical information
5. Download offline maps for your area

### Emergency Activation
1. Press and hold the red SOS button for 3 seconds
2. The app will automatically:
   - Send your location to trusted contacts
   - Activate mesh network broadcasting
   - Display emergency information modal

### Managing Contacts
- Navigate to Emergency Contacts screen
- Add trusted contacts with phone numbers
- Include medical information and emergency notes

### Using Offline Features
- Maps are pre-downloaded for offline use
- Chat works through mesh networking
- First aid guides are stored locally

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React Native with Expo
- **Navigation**: React Navigation v7
- **State Management**: React Context API
- **Storage**: AsyncStorage for local data persistence
- **Location Services**: Expo Location API
- **Contacts**: Expo Contacts API
- **Clipboard**: Expo Clipboard API
- **Icons**: React Native Vector Icons

### Key Components
- **Mesh Service**: Handles offline peer-to-peer communication
- **User Profile Service**: Manages user data and preferences
- **Navigation System**: Stack-based navigation with custom styling
- **Language Provider**: Multi-language support system

### Project Structure
```
src/
├── components/          # Reusable UI components
├── screens/            # App screens and views
├── services/           # Business logic and API services
├── navigation/         # Navigation configuration
├── i18n/              # Internationalization files
├── types/             # TypeScript type definitions
└── assets/            # Static assets and resources
```

## 🔧 Development

### Available Scripts
- Use only when needed, not recomended
- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS simulator
- `npm run web` - Run in web browser

### Building for Production
```bash
# Build for Android APK
npx expo build:android

# Build for iOS
npx expo build:ios
```

### Testing
```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 🤝 Contributing

We welcome contributions to improve the CHT Safety App! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed
- Ensure accessibility compliance

### v1.0.0 (Current)
- Initial release with core emergency features
- Offline mesh networking implementation
- Multi-language support (English/Bengali)
- Emergency contacts and first aid guides
- Offline maps integration

---

**Stay Safe with Nirapotta - Your Digital Safety Companion** 🛡️
