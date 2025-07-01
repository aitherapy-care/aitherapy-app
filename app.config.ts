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
    return 'Aitherapy (Dev)';
  }

  if (IS_PREVIEW) {
    return 'Aitherapy (Preview)';
  }

  return 'Aitherapy';
};

const config: AppJSONConfig = {
  expo: {
    name: getAppName(),
    slug: 'aitherapy',
    version: '1.0.0-beta.1',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'aitherapy',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: {
      buildNumber: '1001',
      supportsTablet: true,
      bundleIdentifier: getUniqueIdentifier('ios'),
      googleServicesFile:
        process.env.GOOGLE_SERVICE_INFO ?? './GoogleService-Info.plist',
      usesAppleSignIn: true,
      associatedDomains: [
        'applinks:aitherapy.care',
        'applinks:staging.aitherapy.care',
      ],
      appleTeamId: '67Z5MZN84H',
    },
    android: {
      versionCode: 1001,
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
              host: '*.aitherapy.care',
            },
          ],
          category: ['BROWSABLE', 'DEFAULT'],
        },
      ],
      package: getUniqueIdentifier(),
      permissions: [
        'com.android.vending.BILLING',
        'android.permission.SCHEDULE_EXACT_ALARM',
      ],
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/adaptive-icon.png',
    },
    plugins: [
      'expo-router',
      [
        '@heartbot/expo-google-authentication',
        {
          iosUrlScheme:
            'com.googleusercontent.apps.762372011562-887vg4d0uo81s0ga3qnbk46h7a3869ld',
        },
      ],
      [
        'expo-notifications',
        {
          icon: './assets/images/android-notification-icon.png',
          color: '#ffffff',
          defaultChannel: 'activity',
          sounds: ['./assets/sounds/notification_sound.wav'],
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
