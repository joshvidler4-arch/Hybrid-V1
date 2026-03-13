import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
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
import { CopyableCommand } from "@/components/CopyableCommand";
import { TOOL_CATEGORIES } from "@/constants/scriptData";

const C = Colors.dark;

export default function ToolDetailScreen() {
  const { id, categoryId } = useLocalSearchParams<{ id: string; categoryId: string }>();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 20;

  const category = TOOL_CATEGORIES.find((c) => c.id === categoryId);
  const tool = category?.tools.find((t) => t.id === id);

  if (!tool || !category) {
    return (
      <View style={styles.bg}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { top: topPad + 8 }]}
        >
          <Feather name="x" size={20} color={C.text} />
        </Pressable>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Tool not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.bg}>
      {/* Close button */}
      <Pressable
        onPress={() => {
          if (Platform.OS !== "web") Haptics.selectionAsync();
          router.back();
        }}
        style={({ pressed }) => [
          styles.backBtn,
          { top: topPad + 8 },
          pressed && { opacity: 0.7 },
        ]}
      >
        <Feather name="x" size={20} color={C.text} />
      </Pressable>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 64, paddingBottom: bottomPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Tool header */}
        <View style={styles.hero}>
          <View style={[styles.catBadge, { backgroundColor: category.color + "15", borderColor: category.color + "30" }]}>
            <Feather name={category.icon as any} size={12} color={category.color} />
            <Text style={[styles.catBadgeText, { color: category.color }]}>
              {category.name}
            </Text>
          </View>
          <Text style={styles.toolName}>{tool.name}</Text>
          <Text style={styles.toolDesc}>{tool.description}</Text>
        </View>

        {/* Tags */}
        <View style={styles.tags}>
          {tool.tags.map((tag) => (
            <View key={tag} style={[styles.tag, { backgroundColor: category.color + "12" }]}>
              <Text style={[styles.tagText, { color: category.color }]}>{tag}</Text>
            </View>
          ))}
        </View>

        {/* Install */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.dot, { backgroundColor: C.tint }]} />
            <Text style={styles.sectionTitle}>Install Command</Text>
          </View>
          <CopyableCommand
            command={tool.installCmd}
            label="Run inside Kali proot"
          />
        </View>

        {/* Usage */}
        {tool.usageCmd && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.dot, { backgroundColor: "#00BFFF" }]} />
              <Text style={styles.sectionTitle}>Example Usage</Text>
            </View>
            <CopyableCommand
              command={tool.usageCmd}
              label="Replace <target> with your target"
            />
          </View>
        )}

        {/* Legal disclaimer */}
        <View style={styles.disclaimer}>
          <Feather name="shield" size={14} color={C.textMuted} />
          <Text style={styles.disclaimerText}>
            Only use security tools on systems you own or have explicit written permission to test. Unauthorized access is illegal.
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
  backBtn: {
    position: "absolute",
    right: 16,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: C.textMuted,
  },
  content: {
    paddingHorizontal: 16,
    gap: 4,
  },
  hero: {
    gap: 8,
    marginBottom: 12,
  },
  catBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  catBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  toolName: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: C.text,
    letterSpacing: -0.5,
  },
  toolDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: C.textMuted,
    lineHeight: 23,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  tag: {
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  section: {
    gap: 10,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.text,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  disclaimer: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    padding: 14,
    alignItems: "flex-start",
    marginTop: 12,
  },
  disclaimerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.textMuted,
    flex: 1,
    lineHeight: 18,
  },
});
