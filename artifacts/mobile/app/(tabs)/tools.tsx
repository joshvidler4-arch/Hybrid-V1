import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { ToolCard } from "@/components/ToolCard";
import { TOOL_CATEGORIES } from "@/constants/scriptData";
import { useFavorites } from "@/context/FavoritesContext";

const C = Colors.dark;
const ALL_TOOLS = TOOL_CATEGORIES.flatMap((c) =>
  c.tools.map((t) => ({ ...t, categoryId: c.id, categoryColor: c.color }))
);

type FilterMode = "all" | "favorites";

export default function ToolsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 90;
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const { favorites } = useFavorites();

  const totalTools = TOOL_CATEGORIES.reduce((a, c) => a + c.tools.length, 0);

  const filteredTools = useMemo(() => {
    let tools = selectedCat === "all"
      ? ALL_TOOLS
      : ALL_TOOLS.filter((t) => t.categoryId === selectedCat);

    if (filterMode === "favorites") {
      tools = tools.filter((t) => favorites.has(t.id));
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      tools = tools.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    return tools;
  }, [selectedCat, search, filterMode, favorites]);

  return (
    <View style={[styles.bg, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Tool Library</Text>
            <Text style={styles.subtitle}>{totalTools} tools · {TOOL_CATEGORIES.length} categories</Text>
          </View>
          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") Haptics.selectionAsync();
              setFilterMode((m) => (m === "favorites" ? "all" : "favorites"));
            }}
            style={[
              styles.favBtn,
              filterMode === "favorites" && { backgroundColor: "#FFD70020", borderColor: "#FFD70050" },
            ]}
          >
            <Feather
              name="star"
              size={16}
              color={filterMode === "favorites" ? "#FFD700" : C.textMuted}
            />
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={C.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search tools..."
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={C.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.pillScroll}
        contentContainerStyle={styles.pillContent}
      >
        <Pressable
          onPress={() => setSelectedCat("all")}
          style={[
            styles.pill,
            selectedCat === "all" && {
              backgroundColor: C.tint + "20",
              borderColor: C.tint + "50",
            },
          ]}
        >
          <Text style={[styles.pillText, selectedCat === "all" && { color: C.tint }]}>
            All
          </Text>
        </Pressable>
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
              <Feather name={cat.icon as any} size={13} color={active ? cat.color : C.textMuted} />
              <Text style={[styles.pillText, active && { color: cat.color }]}>
                {cat.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Results count */}
      {(search || filterMode === "favorites") && (
        <View style={styles.resultsRow}>
          <Text style={styles.resultsText}>
            {filteredTools.length} result{filteredTools.length !== 1 ? "s" : ""}
            {filterMode === "favorites" ? " · Favorites" : ""}
          </Text>
        </View>
      )}

      {/* Tool list */}
      <FlatList
        data={filteredTools}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ToolCard
            tool={item}
            categoryColor={item.categoryColor}
            categoryId={item.categoryId}
          />
        )}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomPad }]}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name={filterMode === "favorites" ? "star" : "search"} size={32} color={C.border} />
            <Text style={styles.emptyTitle}>
              {filterMode === "favorites" ? "No favorites yet" : "No tools found"}
            </Text>
            <Text style={styles.emptyText}>
              {filterMode === "favorites"
                ? "Tap the star on any tool to save it here"
                : "Try a different search term"}
            </Text>
          </View>
        }
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: 16, paddingBottom: 10, gap: 10 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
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
  favBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.text,
  },
  pillScroll: { flexGrow: 0 },
  pillContent: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 10,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  pillText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: C.textMuted,
  },
  resultsRow: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  resultsText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.tint,
  },
  listContent: { paddingHorizontal: 16 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: C.textMuted,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.textMuted,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
