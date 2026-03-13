import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { ToolCard } from "@/components/ToolCard";
import { TOOL_CATEGORIES } from "@/constants/scriptData";

const C = Colors.dark;

export default function ToolsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 90;
  const [selectedCat, setSelectedCat] = useState(TOOL_CATEGORIES[0].id);

  const category = TOOL_CATEGORIES.find((c) => c.id === selectedCat) ?? TOOL_CATEGORIES[0];

  return (
    <View style={[styles.bg, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Tool Library</Text>
        <Text style={styles.subtitle}>{TOOL_CATEGORIES.reduce((a, c) => a + c.tools.length, 0)} tools across {TOOL_CATEGORIES.length} categories</Text>
      </View>

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.pillScroll}
        contentContainerStyle={styles.pillContent}
      >
        {TOOL_CATEGORIES.map((cat) => {
          const active = cat.id === selectedCat;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCat(cat.id)}
              style={[
                styles.pill,
                active && { backgroundColor: cat.color + "20", borderColor: cat.color + "50" },
              ]}
            >
              <Feather
                name={cat.icon as any}
                size={14}
                color={active ? cat.color : C.textMuted}
              />
              <Text style={[styles.pillText, active && { color: cat.color }]}>
                {cat.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Category header */}
      <View style={[styles.catHeader, { borderLeftColor: category.color }]}>
        <Text style={styles.catName}>{category.name}</Text>
        <Text style={styles.catDesc}>{category.description}</Text>
      </View>

      {/* Tool list */}
      <FlatList
        data={category.tools}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ToolCard
            tool={item}
            categoryColor={category.color}
            categoryId={category.id}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: bottomPad },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: C.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 4,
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
  },
  pillScroll: {
    flexGrow: 0,
  },
  pillContent: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 12,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: C.textMuted,
  },
  catHeader: {
    marginHorizontal: 16,
    marginBottom: 14,
    paddingLeft: 12,
    borderLeftWidth: 2,
    gap: 2,
  },
  catName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  catDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
  },
  listContent: {
    paddingHorizontal: 16,
  },
});
