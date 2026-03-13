import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { SETUP_SCRIPT, KALI_TOOL_INSTALLER } from "@/constants/scriptData";

const C = Colors.dark;

type ScriptItem = {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  script: string;
  tag: string;
};

const SCRIPTS: ScriptItem[] = [
  {
    id: "setup",
    title: "Full Setup Script",
    description: "Complete one-shot installer: Termux packages + Kali proot + launch shortcut",
    icon: "download-cloud",
    color: "#39FF14",
    script: SETUP_SCRIPT,
    tag: "Run in Termux",
  },
  {
    id: "tools",
    title: "Kali Tool Installer",
    description: "Install all core pentesting tools inside the Kali proot environment",
    icon: "package",
    color: "#00BFFF",
    script: KALI_TOOL_INSTALLER,
    tag: "Run inside Kali",
  },
];

function ScriptCard({ item }: { item: ScriptItem }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(item.script);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleView = () => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    router.push({ pathname: "/script", params: { id: item.id } });
  };

  return (
    <View style={[styles.card, { borderColor: C.border }]}>
      <View style={styles.cardTop}>
        <View style={[styles.iconBox, { backgroundColor: item.color + "15" }]}>
          <Feather name={item.icon as any} size={22} color={item.color} />
        </View>
        <View style={styles.cardMeta}>
          <View style={[styles.tag, { backgroundColor: item.color + "15" }]}>
            <Text style={[styles.tagText, { color: item.color }]}>{item.tag}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDesc}>{item.description}</Text>
      </View>

      {/* Preview */}
      <View style={styles.preview}>
        <Text style={styles.previewText} numberOfLines={3}>
          {item.script.split("\n").slice(0, 5).join("\n")}
        </Text>
        <View style={styles.previewFade} />
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={handleView}
          style={({ pressed }) => [styles.btnOutline, pressed && { opacity: 0.7 }]}
        >
          <Feather name="eye" size={14} color={C.tint} />
          <Text style={styles.btnOutlineText}>View</Text>
        </Pressable>
        <Pressable
          onPress={handleCopy}
          style={({ pressed }) => [
            styles.btnPrimary,
            { backgroundColor: copied ? C.tintDim + "30" : item.color + "20" },
            { borderColor: copied ? C.tint : item.color + "40" },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Feather name={copied ? "check" : "copy"} size={14} color={copied ? C.tint : item.color} />
          <Text style={[styles.btnPrimaryText, { color: copied ? C.tint : item.color }]}>
            {copied ? "Copied!" : "Copy Script"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function ScriptsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 90;

  return (
    <View style={styles.bg}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 20, paddingBottom: bottomPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Scripts</Text>
          <Text style={styles.subtitle}>
            Ready-to-run bash scripts. Copy and paste into Termux or your SSH client.
          </Text>
        </View>

        <View style={styles.infoBox}>
          <Feather name="terminal" size={14} color={C.tint} />
          <Text style={styles.infoText}>
            These scripts automate the full installation. Save them as <Text style={styles.mono}>.sh</Text> files or paste directly into Termux.
          </Text>
        </View>

        {SCRIPTS.map((item) => (
          <ScriptCard key={item.id} item={item} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: C.background,
  },
  content: {
    paddingHorizontal: 16,
    gap: 16,
  },
  header: {
    gap: 6,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: C.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 20,
  },
  infoBox: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "20",
    borderRadius: 10,
    padding: 12,
    alignItems: "flex-start",
  },
  infoText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    flex: 1,
    lineHeight: 20,
  },
  mono: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    color: C.tint,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    gap: 0,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
    paddingBottom: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardMeta: {},
  tag: {
    borderRadius: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  tagText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  cardBody: {
    paddingHorizontal: 16,
    gap: 4,
  },
  cardTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: C.text,
  },
  cardDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 19,
  },
  preview: {
    margin: 16,
    marginBottom: 12,
    backgroundColor: C.codeBlock,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.codeBorder,
    padding: 12,
    height: 78,
    overflow: "hidden",
  },
  previewText: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 11,
    color: C.tint + "90",
    lineHeight: 18,
  },
  previewFade: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 30,
    backgroundColor: C.codeBlock,
    opacity: 0.95,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  btnOutline: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: C.tint + "30",
    paddingVertical: 11,
    backgroundColor: C.highlight,
  },
  btnOutlineText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.tint,
  },
  btnPrimary: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 9,
    borderWidth: 1,
    paddingVertical: 11,
  },
  btnPrimaryText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
});
