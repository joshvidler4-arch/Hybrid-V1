const { withAndroidManifest } = require("expo/config-plugins");

const withShizuku = (config) => {
  config = withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults;
    const app = manifest.manifest.application?.[0];
    if (!app) return mod;

    // Add ShizukuProvider
    if (!app.provider) app.provider = [];
    const alreadyAdded = app.provider.some(
      (p) => p.$?.["android:name"] === "rikka.shizuku.ShizukuProvider"
    );
    if (!alreadyAdded) {
      app.provider.push({
        $: {
          "android:name": "rikka.shizuku.ShizukuProvider",
          "android:authorities": `${config.android?.package || "com.nethunter.noroot"}.shizuku`,
          "android:multiprocess": "false",
          "android:enabled": "true",
          "android:exported": "true",
          "android:permission": "android.permission.INTERACT_ACROSS_USERS_FULL",
        },
      });
    }

    return mod;
  });
  return config;
};

module.exports = withShizuku;
