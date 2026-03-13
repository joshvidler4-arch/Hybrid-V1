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
import {
  SETUP_SCRIPT,
  KALI_TOOL_INSTALLER,
  SSH_TERMIUS_SCRIPT,
  REVERSE_SHELL_SETUP,
  AUTO_UPDATE_SCRIPT,
  WORDLIST_DOWNLOADER,
  PROXYCHAINS_CONFIG,
  PORT_FORWARD_SCRIPT,
} from "@/constants/scriptData";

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
    description: "Complete installer: Termux packages + Kali proot + launch shortcut",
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
  {
    id: "ssh",
    title: "SSH + Termius Setup",
    description: "Configure SSH server in Termux so you can connect via Termius on the same network",
    icon: "key",
    color: "#FFD700",
    script: SSH_TERMIUS_SCRIPT,
    tag: "Run in Termux",
  },
  {
    id: "revshell",
    title: "Reverse Shell Listener",
    description: "Start a netcat listener to catch incoming reverse shell connections",
    icon: "radio",
    color: "#FF6B6B",
    script: REVERSE_SHELL_SETUP,
    tag: "Run inside Kali",
  },
  {
    id: "wordlists",
    title: "Wordlist Downloader",
    description: "Download and extract rockyou.txt and SecLists",
    icon: "database",
    color: "#9B59B6",
    script: WORDLIST_DOWNLOADER,
    tag: "Run inside Kali",
  },
  {
    id: "proxychains",
    title: "ProxyChains Config",
    description: "Configure ProxyChains for routing traffic anonymously via Tor or SOCKS proxy",
    icon: "shield",
    color: "#FF8C00",
    script: PROXYCHAINS_CONFIG,
    tag: "Run inside Kali",
  },
  {
    id: "portforward",
    title: "SSH Port Forwarding",
    description: "SSH tunneling examples: local, remote, and dynamic SOCKS proxy",
    icon: "git-merge",
    color: "#20C997",
    script: PORT_FORWARD_SCRIPT,
    tag: "Run in Termux",
  },
  {
    id: "update",
    title: "Auto-Update Kali",
    description: "Update all installed Kali packages and pip tools",
    icon: "refresh-cw",
    color: "#4A90E2",
    script: AUTO_UPDATE_SCRIPT,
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
    if (Platform.OS !== "web") Haptics.selectionAsync();
    router.push({ pathname: "/script", params: { id: item.id } });
  };

  const preview = item.script
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"))
    .slice(0, 3)
    .join("\n");

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.iconBox, { backgroundColor: item.color + "15" }]}>
          <Feather name={item.icon as any} size={20} color={item.color} />
        </View>
        <View style={[styles.tag, { backgroundColor: item.color + "15" }]}>
          <Text style={[styles.tagText, { color: item.color }]}>{item.tag}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDesc}>{item.description}</Text>
      </View>

      <View style={styles.preview}>
        <Text style={styles.previewText} numberOfLines={3}>
          {preview || item.script.split("\n").slice(0, 3).join("\n")}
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
            {
              backgroundColor: copied ? C.highlight : item.color + "20",
              borderColor: copied ? C.tint + "40" : item.color + "40",
            },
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
        contentContainerStyle={[styles.content, { paddingTop: topPad + 20, paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Scripts</Text>
          <Text style={styles.subtitle}>
            {SCRIPTS.length} ready-to-run bash scripts. Tap copy then paste into Termux or Termius.
          </Text>
        </View>

        <View style={styles.infoBox}>
          <Feather name="info" size={14} color={C.tint} />
          <Text style={styles.infoText}>
            Save any script as a <Text style={styles.mono}>.sh</Text> file with{" "}
            <Text style={styles.mono}>nano script.sh</Text>, paste, then{" "}
            <Text style={styles.mono}>bash script.sh</Text>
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
  bg: { flex: 1, backgroundColor: C.background },
  content: { paddingHorizontal: 16, gap: 14 },
  header: { gap: 6 },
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
    fontSize: 12,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    overflow: "hidden",
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    paddingBottom: 10,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tag: { borderRadius: 6, paddingHorizontal: 9, paddingVertical: 4 },
  tagText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  cardBody: { paddingHorizontal: 14, gap: 3, paddingBottom: 10 },
  cardTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: C.text,
  },
  cardDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 19,
  },
  preview: {
    marginHorizontal: 14,
    marginBottom: 12,
    backgroundColor: C.codeBlock,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.codeBorder,
    padding: 10,
    height: 70,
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
    height: 24,
    backgroundColor: C.codeBlock,
    opacity: 0.95,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 14,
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
    paddingVertical: 10,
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
    paddingVertical: 10,
  },
  btnPrimaryText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
});
