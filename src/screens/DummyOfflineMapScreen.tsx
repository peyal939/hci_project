import React, { useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const DummyOfflineMapScreen = () => {
  const [imageError, setImageError] = useState(false);
  return (
    <View style={styles.container}>
      {!imageError ? (
        <Image
          source={require('../../assets/hill-tracts-map.png')}
          style={styles.mapImage}
          resizeMode="cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <View style={styles.fallbackBox}>
          <Text style={styles.fallbackText}>Map image could not be loaded.</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  mapImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  fallbackBox: {
    flex: 1,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackText: {
    color: '#FFD54F',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default DummyOfflineMapScreen;
