import {
  AndroidConfig,
  ConfigPlugin,
  withAndroidManifest,
} from "expo/config-plugins";

const withShizuku: ConfigPlugin = (config) => {
  config = withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults;
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);

    // Add Shizuku provider
    const provider = {
      $: {
        "android:name": "rikka.shizuku.ShizukuProvider",
        "android:authorities": `${config.android?.package}.shizuku`,
        "android:multiprocess": "false",
        "android:enabled": "true",
        "android:exported": "true",
        "android:permission": "android.permission.INTERACT_ACROSS_USERS_FULL",
      },
    };

    if (!mainApplication.provider) {
      mainApplication.provider = [];
    }

    const alreadyAdded = mainApplication.provider.some(
      (p: any) => p.$?.["android:name"] === "rikka.shizuku.ShizukuProvider"
    );

    if (!alreadyAdded) {
      mainApplication.provider.push(provider as any);
    }

    // Add queries for Shizuku
    if (!manifest["manifest"]["queries"]) {
      manifest["manifest"]["queries"] = [];
    }

    return mod;
  });

  return config;
};

export default withShizuku;
