const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withCustomAndroidManifestForAppsflyer(config) {
  return withAndroidManifest(config, async config => {
    const androidManifest = config.modResults;
    const manifest = androidManifest.manifest;

    // Ensure xmlns:tools is present in the <manifest> tag
    if (!manifest.$['xmlns:tools']) {
      manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    }

    const application = manifest.application[0];
    const activity = application.activity[0];

    // Add tools:replace attribute for dataExtractionRules and fullBackupContent
    application['$']['tools:replace'] =
      'android:dataExtractionRules, android:fullBackupContent';

    // Set dataExtractionRules and fullBackupContent as attributes within <application>
    application['$']['android:dataExtractionRules'] =
      '@xml/secure_store_data_extraction_rules';
    application['$']['android:fullBackupContent'] =
      '@xml/secure_store_backup_rules';

    // Add tools:replace attribute for dataExtractionRules and fullBackupContent
    activity['$']['tools:replace'] =
      'android:dataExtractionRules, android:fullBackupContent';

    // Set dataExtractionRules and fullBackupContent as attributes within <application>
    activity['$']['android:dataExtractionRules'] =
      '@xml/secure_store_data_extraction_rules';
    activity['$']['android:fullBackupContent'] =
      '@xml/secure_store_backup_rules';

    return config;
  });
};
