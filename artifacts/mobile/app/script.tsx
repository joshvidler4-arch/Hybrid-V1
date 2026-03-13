import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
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

const SCRIPT_MAP: Record<string, { title: string; script: string; tag: string; color: string }> = {
  setup: {
    title: "Full Setup Script",
    script: SETUP_SCRIPT,
    tag: "Run in Termux",
    color: "#39FF14",
  },
  tools: {
    title: "Kali Tool Installer",
    script: KALI_TOOL_INSTALLER,
    tag: "Run inside Kali",
    color: "#00BFFF",
  },
};

export default function ScriptViewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 20;
  const [copied, setCopied] = useState(false);

  const data = id ? SCRIPT_MAP[id] : null;

  const handleCopy = async () => {
    if (!data) return;
    await Clipboard.setStringAsync(data.script);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!data) {
    return (
      <View style={[styles.bg, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="x" size={20} color={C.text} />
        </Pressable>
        <View style={styles.center}>
          <Text style={styles.notFound}>Script not found</Text>
        </View>
      </View>
    );
  }

  const lines = data.script.split("\n");

  return (
    <View style={styles.bg}>
      {/* Header bar */}
      <View style={[styles.topBar, { paddingTop: topPad + 8 }]}>
        <Pressable
          onPress={() => {
            if (Platform.OS !== "web") Haptics.selectionAsync();
            router.back();
          }}
          style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.7 }]}
        >
          <Feather name="x" size={18} color={C.text} />
        </Pressable>

        <View style={styles.titleArea}>
          <Text style={styles.headerTitle} numberOfLines={1}>{data.title}</Text>
          <View style={[styles.tag, { backgroundColor: data.color + "15" }]}>
            <Text style={[styles.tagText, { color: data.color }]}>{data.tag}</Text>
          </View>
        </View>

        <Pressable
          onPress={handleCopy}
          style={({ pressed }) => [
            styles.copyBtn,
            { borderColor: copied ? C.tint + "40" : C.border },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Feather name={copied ? "check" : "copy"} size={16} color={copied ? C.tint : C.textMuted} />
        </Pressable>
      </View>

      {/* Script content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.codeContent, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        horizontal={false}
      >
        {lines.map((line, i) => (
          <View key={i} style={styles.lineRow}>
            <Text style={styles.lineNum}>{i + 1}</Text>
            <Text
              style={[
                styles.codeLine,
                line.startsWith("#") && styles.comment,
                line.startsWith("echo") && styles.echo,
                line.includes("apt install") && styles.install,
              ]}
              selectable
            >
              {line || " "}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Copy footer */}
      <View style={[styles.footer, { paddingBottom: bottomPad + 10 }]}>
        <Pressable
          onPress={handleCopy}
          style={({ pressed }) => [
            styles.copyFooterBtn,
            { backgroundColor: copied ? C.highlight : data.color + "20", borderColor: data.color + "40" },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Feather name={copied ? "check" : "copy"} size={16} color={copied ? C.tint : data.color} />
          <Text style={[styles.copyFooterText, { color: copied ? C.tint : data.color }]}>
            {copied ? "Copied to clipboard!" : "Copy entire script"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: C.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  titleArea: {
    flex: 1,
    gap: 4,
  },
  headerTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  tag: {
    alignSelf: "flex-start",
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  tagText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
  },
  copyBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: C.card,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  scroll: {
    flex: 1,
  },
  codeContent: {
    paddingHorizontal: 0,
    paddingTop: 8,
  },
  lineRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 1,
    gap: 12,
  },
  lineNum: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 12,
    color: C.textMuted + "60",
    width: 28,
    textAlign: "right",
    lineHeight: 20,
    flexShrink: 0,
  },
  codeLine: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 12,
    color: C.text,
    flex: 1,
    lineHeight: 20,
  },
  comment: {
    color: C.textMuted,
    fontStyle: "italic",
  },
  echo: {
    color: "#FFD700",
  },
  install: {
    color: "#00BFFF",
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
    backgroundColor: C.background,
  },
  copyFooterBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
  },
  copyFooterText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFound: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: C.textMuted,
  },
  backBtn: {
    position: "absolute",
    right: 16,
    top: 16,
    zIndex: 10,
  },
});
