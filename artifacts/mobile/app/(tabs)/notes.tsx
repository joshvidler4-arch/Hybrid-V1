import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";

const C = Colors.dark;
const STORAGE_KEY = "@nethunter_notes";

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  color: string;
};

const NOTE_COLORS = [
  { id: "green", value: "#39FF14" },
  { id: "blue", value: "#00BFFF" },
  { id: "red", value: "#FF6B6B" },
  { id: "yellow", value: "#FFD700" },
  { id: "purple", value: "#9B59B6" },
  { id: "orange", value: "#FF8C00" },
];

function makeId() {
  return Date.now().toString() + Math.random().toString(36).substring(2, 7);
}

function timeAgo(ts: number): string {
  const secs = Math.floor((Date.now() - ts) / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// ─── Note Editor ──────────────────────────────
function NoteEditor({
  note,
  onSave,
  onDelete,
  onBack,
}: {
  note: Note;
  onSave: (n: Note) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [color, setColor] = useState(note.color);
  const isDirty = useRef(false);

  const handleSave = useCallback(() => {
    onSave({ ...note, title: title.trim() || "Untitled", content, color, updatedAt: Date.now() });
  }, [note, title, content, color, onSave]);

  const handleDelete = () => {
    Alert.alert("Delete Note", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => { onDelete(note.id); onBack(); } },
    ]);
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(content);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.editor, { paddingTop: topPad + 8 }]}>
      {/* Toolbar */}
      <View style={styles.editorToolbar}>
        <Pressable
          onPress={() => { handleSave(); onBack(); }}
          style={({ pressed }) => [styles.toolbarBtn, pressed && { opacity: 0.7 }]}
        >
          <Feather name="chevron-left" size={20} color={C.tint} />
          <Text style={styles.toolbarBack}>Notes</Text>
        </Pressable>
        <View style={styles.toolbarRight}>
          <Pressable onPress={handleCopy} style={styles.toolbarIcon} hitSlop={8}>
            <Feather name="copy" size={17} color={C.textMuted} />
          </Pressable>
          <Pressable onPress={handleDelete} style={styles.toolbarIcon} hitSlop={8}>
            <Feather name="trash-2" size={17} color="#FF4444" />
          </Pressable>
          <Pressable
            onPress={() => { handleSave(); onBack(); }}
            style={styles.saveBtn}
          >
            <Text style={styles.saveBtnText}>Save</Text>
          </Pressable>
        </View>
      </View>

      {/* Color picker */}
      <View style={styles.colorRow}>
        {NOTE_COLORS.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => { setColor(c.value); if (Platform.OS !== "web") Haptics.selectionAsync(); }}
            style={[
              styles.colorDot,
              { backgroundColor: c.value },
              color === c.value && styles.colorDotActive,
            ]}
          />
        ))}
      </View>

      {/* Title */}
      <TextInput
        style={styles.titleInput}
        value={title}
        onChangeText={(v) => { setTitle(v); isDirty.current = true; }}
        placeholder="Title"
        placeholderTextColor={C.textMuted}
        multiline={false}
        returnKeyType="next"
      />

      {/* Content */}
      <TextInput
        style={styles.contentInput}
        value={content}
        onChangeText={(v) => { setContent(v); isDirty.current = true; }}
        placeholder="Write your notes, target IPs, credentials, findings..."
        placeholderTextColor={C.textMuted}
        multiline
        textAlignVertical="top"
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

// ─── Note List ────────────────────────────────
export default function NotesScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 90;
  const [notes, setNotes] = useState<Note[]>([]);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) setNotes(JSON.parse(val));
    });
  }, []);

  const persist = (updated: Note[]) => {
    setNotes(updated);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const createNote = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const n: Note = {
      id: makeId(),
      title: "",
      content: "",
      color: "#39FF14",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setEditingNote(n);
  };

  const handleSave = (updated: Note) => {
    const idx = notes.findIndex((n) => n.id === updated.id);
    if (idx >= 0) {
      const next = [...notes];
      next[idx] = updated;
      persist(next);
    } else {
      persist([updated, ...notes]);
    }
    setEditingNote(null);
  };

  const handleDelete = (id: string) => {
    persist(notes.filter((n) => n.id !== id));
  };

  if (editingNote) {
    return (
      <NoteEditor
        note={editingNote}
        onSave={handleSave}
        onDelete={handleDelete}
        onBack={() => setEditingNote(null)}
      />
    );
  }

  return (
    <View style={[styles.bg, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Notes</Text>
        <Pressable
          onPress={createNote}
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.8 }]}
        >
          <Feather name="plus" size={18} color="#0A0E0A" />
        </Pressable>
      </View>

      <FlatList
        data={notes.sort((a, b) => b.updatedAt - a.updatedAt)}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") Haptics.selectionAsync();
              setEditingNote(item);
            }}
            style={({ pressed }) => [styles.noteCard, pressed && { opacity: 0.8 }]}
          >
            <View style={[styles.noteAccent, { backgroundColor: item.color }]} />
            <Text style={styles.noteTitle} numberOfLines={2}>
              {item.title || "Untitled"}
            </Text>
            <Text style={styles.notePreview} numberOfLines={4}>
              {item.content || "Empty note"}
            </Text>
            <Text style={styles.noteTime}>{timeAgo(item.updatedAt)}</Text>
          </Pressable>
        )}
        contentContainerStyle={[
          styles.grid,
          { paddingBottom: bottomPad },
          notes.length === 0 && { flex: 1 },
        ]}
        columnWrapperStyle={{ gap: 10 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="edit-3" size={40} color={C.border} />
            <Text style={styles.emptyTitle}>No notes yet</Text>
            <Text style={styles.emptyText}>
              Tap + to add notes for targets, IPs, credentials, or findings
            </Text>
            <Pressable onPress={createNote} style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>Create first note</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: C.text,
    letterSpacing: -0.5,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: { paddingHorizontal: 16 },
  noteCard: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    padding: 13,
    gap: 6,
    overflow: "hidden",
    minHeight: 120,
  },
  noteAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  noteTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.text,
    marginTop: 6,
  },
  notePreview: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.textMuted,
    lineHeight: 18,
    flex: 1,
  },
  noteTime: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.textMuted + "80",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: C.textMuted,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.textMuted,
    textAlign: "center",
    lineHeight: 21,
  },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "30",
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  emptyBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.tint,
  },

  // Editor
  editor: {
    flex: 1,
    backgroundColor: C.background,
  },
  editorToolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  toolbarBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  toolbarBack: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: C.tint,
  },
  toolbarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  toolbarIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    backgroundColor: C.tint,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  saveBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "#0A0E0A",
  },
  colorRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    opacity: 0.6,
  },
  colorDotActive: {
    opacity: 1,
    transform: [{ scale: 1.2 }],
  },
  titleInput: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: C.text,
    paddingHorizontal: 16,
    paddingVertical: 8,
    letterSpacing: -0.3,
  },
  contentInput: {
    flex: 1,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 13,
    color: C.text,
    paddingHorizontal: 16,
    paddingTop: 8,
    lineHeight: 22,
  },
});
