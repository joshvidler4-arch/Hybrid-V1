import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import React, { useState } from "react";
import {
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
import {
  CHEAT_SECTIONS,
  CTF_RESOURCES,
  PAYLOAD_TEMPLATES,
} from "@/constants/scriptData";

const C = Colors.dark;

type Tab = "cheatsheet" | "payloads" | "ctf";

// ─── Cheat Sheet ───────────────────────────────
function CheatItem({ label, command, note }: { label: string; command: string; note?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await Clipboard.setStringAsync(command);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <Pressable onPress={handleCopy} style={({ pressed }) => [styles.cheatItem, pressed && { opacity: 0.8 }]}>
      <View style={styles.cheatLeft}>
        <Text style={styles.cheatLabel}>{label}</Text>
        <Text style={styles.cheatCmd} selectable numberOfLines={2}>
          {command}
        </Text>
        {note && <Text style={styles.cheatNote}>{note}</Text>}
      </View>
      <Feather
        name={copied ? "check" : "copy"}
        size={13}
        color={copied ? C.tint : C.textMuted}
        style={{ flexShrink: 0, marginTop: 2 }}
      />
    </Pressable>
  );
}

function CheatSheetTab() {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(["nmap"]));
  const toggle = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  return (
    <View style={styles.tabContent}>
      {CHEAT_SECTIONS.map((section) => {
        const open = openSections.has(section.id);
        return (
          <View key={section.id} style={styles.cheatSection}>
            <Pressable
              onPress={() => toggle(section.id)}
              style={({ pressed }) => [styles.cheatHeader, pressed && { opacity: 0.8 }]}
            >
              <View style={styles.cheatHeaderLeft}>
                <View style={[styles.cheatDot, { backgroundColor: section.color }]} />
                <Text style={styles.cheatSectionTitle}>{section.title}</Text>
                <Text style={styles.cheatCount}>{section.items.length}</Text>
              </View>
              <Feather name={open ? "chevron-up" : "chevron-down"} size={16} color={C.textMuted} />
            </Pressable>
            {open && (
              <View style={styles.cheatBody}>
                {section.items.map((item) => (
                  <CheatItem key={item.id} label={item.label} command={item.command} note={item.note} />
                ))}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

// ─── Payload Builder ───────────────────────────
function PayloadBuilderTab() {
  const [ip, setIp] = useState("10.10.10.1");
  const [port, setPort] = useState("4444");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (templateId: string, payload: string) => {
    await Clipboard.setStringAsync(payload);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCopiedId(templateId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <View style={styles.tabContent}>
      {/* IP + Port inputs */}
      <View style={styles.builderInputs}>
        <View style={styles.inputWrap}>
          <Text style={styles.inputLabel}>LHOST (Your IP)</Text>
          <TextInput
            style={styles.input}
            value={ip}
            onChangeText={setIp}
            placeholder="10.10.10.1"
            placeholderTextColor={C.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.inputWrap}>
          <Text style={styles.inputLabel}>LPORT</Text>
          <TextInput
            style={styles.input}
            value={port}
            onChangeText={setPort}
            placeholder="4444"
            placeholderTextColor={C.textMuted}
            keyboardType="number-pad"
          />
        </View>
      </View>

      <View style={styles.builderNote}>
        <Feather name="info" size={13} color={C.tint} />
        <Text style={styles.builderNoteText}>
          Tap any payload to copy it with your IP and port filled in.
        </Text>
      </View>

      {PAYLOAD_TEMPLATES.map((tmpl) => {
        const payload = tmpl.template(ip || "LHOST", port || "LPORT");
        const copied = copiedId === tmpl.id;
        return (
          <Pressable
            key={tmpl.id}
            onPress={() => handleCopy(tmpl.id, payload)}
            style={({ pressed }) => [styles.payloadCard, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.payloadTop}>
              <View style={styles.payloadMeta}>
                <View style={[styles.langBadge, { backgroundColor: tmpl.color + "20" }]}>
                  <Text style={[styles.langText, { color: tmpl.color }]}>{tmpl.language}</Text>
                </View>
                <Text style={styles.payloadName}>{tmpl.name}</Text>
              </View>
              <View style={[styles.copyIndicator, copied && { backgroundColor: C.highlight }]}>
                <Feather name={copied ? "check" : "copy"} size={13} color={copied ? C.tint : C.textMuted} />
              </View>
            </View>
            <Text style={styles.payloadDesc}>{tmpl.description}</Text>
            <View style={styles.payloadPreview}>
              <Text style={styles.payloadCode} numberOfLines={2} selectable>
                {payload}
              </Text>
            </View>
          </Pressable>
        );
      })}

      <View style={styles.listenerBox}>
        <Text style={styles.listenerTitle}>Catch the shell</Text>
        <Text style={styles.listenerDesc}>Start a listener before sending the payload:</Text>
        <Pressable
          onPress={() => {
            Clipboard.setStringAsync(`nc -lvnp ${port || "4444"}`);
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          style={styles.listenerCmd}
        >
          <Text style={styles.listenerCmdText}>{`nc -lvnp ${port || "4444"}`}</Text>
          <Feather name="copy" size={13} color={C.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}

// ─── CTF Resources ─────────────────────────────
function CTFTab() {
  const openUrl = (url: string) => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    Linking.openURL(url);
  };
  return (
    <View style={styles.tabContent}>
      <View style={styles.ctfIntro}>
        <Feather name="flag" size={16} color={C.tint} />
        <Text style={styles.ctfIntroText}>
          Platforms to practice legally. All links open in your browser.
        </Text>
      </View>
      {CTF_RESOURCES.map((res) => (
        <Pressable
          key={res.id}
          onPress={() => openUrl(res.url)}
          style={({ pressed }) => [styles.ctfCard, pressed && { opacity: 0.85 }]}
        >
          <View style={styles.ctfTop}>
            <View style={[styles.ctfIcon, { backgroundColor: res.color + "15" }]}>
              <Feather name={res.icon as any} size={18} color={res.color} />
            </View>
            <View style={styles.ctfInfo}>
              <Text style={styles.ctfName}>{res.name}</Text>
              <View style={[styles.ctfDiffBadge, { backgroundColor: res.color + "15" }]}>
                <Text style={[styles.ctfDiff, { color: res.color }]}>{res.difficulty}</Text>
              </View>
            </View>
            <Feather name="external-link" size={14} color={C.textMuted} />
          </View>
          <Text style={styles.ctfDesc}>{res.description}</Text>
          <Text style={styles.ctfUrl}>{res.url.replace("https://", "")}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// ─── Main Screen ───────────────────────────────
export default function HacksScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 90;
  const [activeTab, setActiveTab] = useState<Tab>("cheatsheet");

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "cheatsheet", label: "Cheat Sheet", icon: "book-open" },
    { id: "payloads", label: "Payloads", icon: "terminal" },
    { id: "ctf", label: "CTF", icon: "flag" },
  ];

  return (
    <View style={[styles.bg, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Hacks</Text>
        <Text style={styles.subtitle}>Cheat sheets, reverse shell payloads, and CTF platforms</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <Pressable
              key={tab.id}
              onPress={() => {
                if (Platform.OS !== "web") Haptics.selectionAsync();
                setActiveTab(tab.id);
              }}
              style={[styles.tabBtn, active && styles.tabBtnActive]}
            >
              <Feather name={tab.icon as any} size={14} color={active ? C.tint : C.textMuted} />
              <Text style={[styles.tabLabel, active && { color: C.tint }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === "cheatsheet" && <CheatSheetTab />}
        {activeTab === "payloads" && <PayloadBuilderTab />}
        {activeTab === "ctf" && <CTFTab />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: 16, paddingBottom: 12, gap: 4 },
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
  tabBar: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: C.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 7,
    paddingVertical: 8,
  },
  tabBtnActive: {
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "30",
  },
  tabLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: C.textMuted,
  },
  scrollContent: { paddingHorizontal: 16 },
  tabContent: { gap: 10 },

  // Cheat sheet
  cheatSection: {
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    overflow: "hidden",
  },
  cheatHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  cheatHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cheatDot: { width: 8, height: 8, borderRadius: 4 },
  cheatSectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  cheatCount: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.textMuted,
    backgroundColor: C.border,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  cheatBody: {
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  cheatItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border + "60",
  },
  cheatLeft: { flex: 1, gap: 2 },
  cheatLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.textMuted,
  },
  cheatCmd: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 12,
    color: C.tint,
    lineHeight: 18,
  },
  cheatNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.textMuted,
    fontStyle: "italic",
  },

  // Payload builder
  builderInputs: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 4,
  },
  inputWrap: { flex: 1, gap: 5 },
  inputLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: C.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 14,
    color: C.tint,
  },
  builderNote: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: C.highlight,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.tint + "20",
    padding: 10,
    alignItems: "flex-start",
  },
  builderNoteText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.textMuted,
    flex: 1,
    lineHeight: 18,
  },
  payloadCard: {
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    padding: 13,
    gap: 6,
  },
  payloadTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  payloadMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  langBadge: {
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  langText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  payloadName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.text,
  },
  copyIndicator: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: C.codeBlock,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  payloadDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.textMuted,
    lineHeight: 17,
  },
  payloadPreview: {
    backgroundColor: C.codeBlock,
    borderRadius: 7,
    padding: 9,
    borderWidth: 1,
    borderColor: C.codeBorder,
  },
  payloadCode: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 11,
    color: C.tint + "cc",
    lineHeight: 17,
  },
  listenerBox: {
    backgroundColor: C.codeBlock,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.codeBorder,
    padding: 14,
    gap: 6,
    marginTop: 4,
  },
  listenerTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.text,
  },
  listenerDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.textMuted,
  },
  listenerCmd: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
  },
  listenerCmdText: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 13,
    color: C.tint,
  },

  // CTF
  ctfIntro: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: C.highlight,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.tint + "20",
    padding: 12,
    alignItems: "center",
  },
  ctfIntroText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    flex: 1,
    lineHeight: 19,
  },
  ctfCard: {
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    gap: 6,
  },
  ctfTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  ctfIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  ctfInfo: { flex: 1, gap: 4 },
  ctfName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  ctfDiffBadge: {
    alignSelf: "flex-start",
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  ctfDiff: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  ctfDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 19,
  },
  ctfUrl: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 11,
    color: C.textMuted,
  },
});
