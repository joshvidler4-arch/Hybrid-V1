import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { SectionCard } from "@/components/SectionCard";
import { SETUP_STEPS } from "@/constants/scriptData";

const C = Colors.dark;

export default function SetupScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 90;

  return (
    <View style={styles.bg}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 20, paddingBottom: bottomPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badge}>
            <Feather name="terminal" size={16} color={C.tint} />
            <Text style={styles.badgeText}>NO ROOT</Text>
          </View>
          <Text style={styles.title}>NetHunter Setup</Text>
          <Text style={styles.subtitle}>
            Install a full Kali Linux environment on Android via Termux — no root access required.
          </Text>
        </View>

        {/* Warning */}
        <View style={styles.warningBox}>
          <Feather name="alert-triangle" size={16} color="#FFAA00" />
          <Text style={styles.warningText}>
            Download Termux from <Text style={styles.warningLink}>F-Droid only</Text> — not Google Play Store. The Play version is outdated and incompatible.
          </Text>
        </View>

        {/* Steps */}
        <Text style={styles.sectionLabel}>Installation Steps</Text>
        {SETUP_STEPS.map((step, i) => (
          <SectionCard key={step.id} section={step} defaultOpen={i === 0} />
        ))}

        {/* Note */}
        <View style={styles.noteBox}>
          <Feather name="info" size={14} color={C.tint} />
          <Text style={styles.noteText}>
            All tools run in a proot container — no actual root access to your Android device is required. Tap any command to copy it to clipboard.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: C.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
  },
  header: {
    gap: 10,
    marginBottom: 20,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "30",
    alignSelf: "flex-start",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: C.tint,
    letterSpacing: 1.2,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: C.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.textMuted,
    lineHeight: 22,
  },
  warningBox: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#FFAA0012",
    borderWidth: 1,
    borderColor: "#FFAA0030",
    borderRadius: 10,
    padding: 14,
    alignItems: "flex-start",
    marginBottom: 24,
  },
  warningText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "#FFAA00CC",
    flex: 1,
    lineHeight: 20,
  },
  warningLink: {
    fontFamily: "Inter_600SemiBold",
    color: "#FFAA00",
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: C.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  noteBox: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "20",
    borderRadius: 10,
    padding: 14,
    alignItems: "flex-start",
    marginTop: 8,
  },
  noteText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    flex: 1,
    lineHeight: 20,
  },
});
