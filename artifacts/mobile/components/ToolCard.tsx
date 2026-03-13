import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "@/constants/colors";
import type { Tool } from "@/constants/scriptData";

type Props = {
  tool: Tool;
  categoryColor: string;
  categoryId: string;
};

const C = Colors.dark;

export function ToolCard({ tool, categoryColor, categoryId }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(tool.installCmd);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    router.push({
      pathname: "/tool/[id]",
      params: { id: tool.id, categoryId },
    });
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{tool.name}</Text>
          <Pressable
            onPress={handleCopy}
            style={[styles.copyBtn, { borderColor: copied ? categoryColor + "60" : C.border }]}
            hitSlop={8}
          >
            <Feather
              name={copied ? "check" : "copy"}
              size={13}
              color={copied ? categoryColor : C.textMuted}
            />
          </Pressable>
        </View>
        <Text style={styles.desc} numberOfLines={2}>
          {tool.description}
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.tags}>
          {tool.tags.slice(0, 2).map((tag) => (
            <View key={tag} style={[styles.tag, { backgroundColor: categoryColor + "15" }]}>
              <Text style={[styles.tagText, { color: categoryColor }]}>{tag}</Text>
            </View>
          ))}
        </View>
        <Feather name="chevron-right" size={14} color={C.textMuted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    gap: 10,
  },
  pressed: {
    opacity: 0.85,
    borderColor: C.border,
    transform: [{ scale: 0.99 }],
  },
  top: {
    gap: 4,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  desc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 18,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tags: {
    flexDirection: "row",
    gap: 6,
  },
  tag: {
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  tagText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  copyBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: C.codeBlock,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
