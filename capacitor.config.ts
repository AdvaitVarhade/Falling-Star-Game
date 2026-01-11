import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.spaceshooter',
  appName: 'Pixel Space Shooter',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#000010',
      showSpinner: false
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#000010'
    }
  }
};

export default config;