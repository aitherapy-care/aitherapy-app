import type { AppJSONConfig } from 'expo/config';

const IS_DEV = process.env.APP_VARIANT === 'development';
const IS_PREVIEW = process.env.APP_VARIANT === 'preview';

const getUniqueIdentifier = (platform?: string) => {
  if (IS_DEV) {
    if (platform === 'ios') return 'com.aitherapy.aitherapy-ios';

    return 'com.aitherapy.aitherapystaging';
  }

  if (IS_PREVIEW) {
    if (platform === 'ios') return 'com.aitherapy.aitherapy-ios';

    return 'com.aitherapy.aitherapystaging';
  }

  if (platform === 'ios') return 'com.aitherapy.aitherapy-ios';

  return 'com.aitherapy.aitherapy';
};

const getAppName = () => {
  if (IS_DEV) {
    return 'Faye (Dev)';
  }

  if (IS_PREVIEW) {
    return 'Faye (Preview)';
  }

  return 'Faye';
};

const config: AppJSONConfig = {
  expo: {
    name: getAppName(),
    slug: 'aitherapy',
    version: '2.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'aitherapy',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    updates: {
      url: 'https://u.expo.dev/8f55a3ee-850d-4e86-9513-6d98926cd4b6',
    },
    runtimeVersion: '1.0.0',
    ios: {
      buildNumber: '2000',
      supportsTablet: true,
      bundleIdentifier: getUniqueIdentifier('ios'),
      googleServicesFile:
        process.env.GOOGLE_SERVICE_INFO ?? './GoogleService-Info.plist',
      usesAppleSignIn: true,
      associatedDomains: [
        'applinks:aitherapy.care',
        'applinks:www.aitherapy.care',
        'applinks:www.talktofayeai.com',
        'applinks:talktofayeai.com',
      ],
      appleTeamId: '67Z5MZN84H',
      config: {
        usesNonExemptEncryption: false,
      },
    },
    android: {
      versionCode: 47,
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      googleServicesFile:
        process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: true,
          data: [
            {
              scheme: 'https',
              host: 'www.aitherapy.care',
            },
            {
              scheme: 'https',
              host: 'www.talktofayeai.com',
            },
          ],
          category: ['BROWSABLE', 'DEFAULT'],
        },
        {
          action: 'VIEW',
          autoVerify: true,
          category: ['DEFAULT', 'BROWSABLE'],
          data: {
            scheme: 'https',
            host: 'aitherapy.onelink.me',
          },
        },
      ],
      package: getUniqueIdentifier(),
      permissions: [
        'com.android.vending.BILLING',
        'android.permission.SCHEDULE_EXACT_ALARM',
      ],
      blockedPermissions: ['com.google.android.gms.permission.AD_ID'],
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/adaptive-icon.png',
    },
    plugins: [
      'expo-router',
      'expo-apple-authentication',
      'expo-localization',
      'expo-speech-recognition',
      [
        '@heartbot/expo-google-authentication',
        {
          iosUrlScheme: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
        },
      ],
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash.png',
          resizeMode: 'contain',
          backgroundColor: '#3664FD',
        },
      ],
      [
        'expo-build-properties',
        {
          ios: {
            useFrameworks: 'static',
          },
          android: {
            compileSdkVersion: 35,
            targetSdkVersion: 35,
            buildToolsVersion: '35.0.0',
          },
        },
      ],
      [
        'expo-secure-store',
        {
          configureAndroidBackup: true,
        },
      ],
      ['./android-appsflyer-plugin'],
      [
        'react-native-appsflyer',
        {
          appsFlyerDevKey: process.env.APPSFLYER_DEV_KEY,
          appId: process.env.EXPO_PUBLIC_IOS_APP_ID,
        },
      ],
      ['./android-manifest-plugin'],
      ['./android-notifee-fix-plugin', 'custom'],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {
        origin: false,
      },
      eas: {
        projectId: '8f55a3ee-850d-4e86-9513-6d98926cd4b6',
      },
    },
    owner: 'aitherapy',
  },
};

export default config;
