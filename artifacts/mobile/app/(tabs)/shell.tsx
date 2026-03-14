import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { ADB_COMMANDS, SHIZUKU_SETUP } from "@/constants/scriptData";

const C = Colors.dark;

type OutputLine = {
  id: string;
  text: string;
  type: "cmd" | "stdout" | "stderr" | "info" | "error";
};

type ShizukuStatus = "unavailable" | "not_running" | "no_permission" | "ready" | "loading";

function makeId() {
  return Date.now().toString() + Math.random().toString(36).substring(2, 7);
}

const QUICK_CMDS = [
  "id",
  "whoami",
  "uname -a",
  "ip addr",
  "netstat -tlnp",
  "ps aux | head -20",
  "df -h",
  "cat /proc/version",
  "getprop ro.build.version.release",
  "pm list packages -3",
];

export default function ShellScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [tab, setTab] = useState<"terminal" | "guide" | "adb">("terminal");
  const [status, setStatus] = useState<ShizukuStatus>("loading");
  const [output, setOutput] = useState<OutputLine[]>([
    {
      id: "welcome",
      text: "NetHunter Shizuku Shell — Initializing...",
      type: "info",
    },
  ]);
  const [cmd, setCmd] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [running, setRunning] = useState(false);
  const listRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);

  const appendLine = useCallback((text: string, type: OutputLine["type"]) => {
    setOutput((prev) => [...prev, { id: makeId(), text, type }]);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
  }, []);

  useEffect(() => {
    checkShizuku();
  }, []);

  const checkShizuku = async () => {
    setStatus("loading");
    if (Platform.OS !== "android") {
      setStatus("unavailable");
      appendLine("[!] Shizuku only works on Android devices", "error");
      appendLine("[*] Use the ADB Guide tab to set up wireless debugging", "info");
      return;
    }
    try {
      const { getStatus, isAvailable } = await import("expo-shizuku");
      const s = await getStatus();
      setStatus(s);
      if (s === "ready") {
        appendLine("[+] Shizuku connected — ADB-level shell ready", "info");
        const res = await (await import("expo-shizuku")).exec("id");
        appendLine(`[+] ${res.stdout}`, "stdout");
      } else if (s === "not_running") {
        appendLine("[!] Shizuku service not running", "error");
        appendLine("[*] Open the Shizuku app and start the service via wireless debugging", "info");
      } else if (s === "no_permission") {
        appendLine("[!] Shizuku permission not granted", "error");
        appendLine("[*] Tap 'Grant Permission' below", "info");
      } else {
        appendLine("[!] Shizuku unavailable — install from Play Store", "error");
      }
    } catch {
      setStatus("unavailable");
      appendLine("[!] Shizuku module not loaded — this works in the built APK only", "error");
      appendLine("[*] See the Setup Guide tab for Shizuku installation", "info");
    }
  };

  const requestPermission = async () => {
    try {
      const { requestPermission } = await import("expo-shizuku");
      const granted = await requestPermission();
      if (granted) {
        setStatus("ready");
        appendLine("[+] Shizuku permission granted!", "info");
      } else {
        appendLine("[!] Permission denied", "error");
      }
    } catch (e: any) {
      appendLine(`[!] ${e.message}`, "error");
    }
  };

  const runCommand = async (command?: string) => {
    const c = (command ?? cmd).trim();
    if (!c) return;

    appendLine(`$ ${c}`, "cmd");
    setCmd("");
    setHistory((prev) => [c, ...prev.slice(0, 49)]);
    setHistoryIdx(-1);

    if (status !== "ready") {
      appendLine("[!] Shizuku not ready. Check the Setup Guide tab.", "error");
      return;
    }

    setRunning(true);
    try {
      const { exec } = await import("expo-shizuku");
      const res = await exec(c);
      if (res.stdout) {
        res.stdout.split("\n").forEach((line) => appendLine(line, "stdout"));
      }
      if (res.stderr) {
        res.stderr.split("\n").forEach((line) => appendLine(line, "stderr"));
      }
      appendLine(`[exit ${res.exitCode}]`, "info");
    } catch (e: any) {
      appendLine(`[!] Error: ${e.message}`, "error");
    } finally {
      setRunning(false);
    }
  };

  const clearOutput = () => {
    setOutput([{ id: makeId(), text: "[*] Terminal cleared", type: "info" }]);
  };

  const getLineColor = (type: OutputLine["type"]) => {
    switch (type) {
      case "cmd": return C.tint;
      case "stdout": return "#E8F5E8";
      case "stderr": return "#FF8C00";
      case "info": return "#00BFFF";
      case "error": return "#FF6B6B";
    }
  };

  const statusInfo = {
    loading: { color: "#FFD700", label: "Checking...", icon: "loader" },
    ready: { color: C.tint, label: "Shizuku Ready", icon: "check-circle" },
    not_running: { color: "#FF8C00", label: "Not Running", icon: "alert-circle" },
    no_permission: { color: "#FFD700", label: "No Permission", icon: "shield-off" },
    unavailable: { color: "#FF6B6B", label: "Unavailable", icon: "x-circle" },
  }[status];

  return (
    <View style={[styles.bg, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Shizuku Shell</Text>
            <Text style={styles.subtitle}>ADB-level access · No root required</Text>
          </View>
          <View style={[styles.statusBadge, { borderColor: statusInfo.color + "40", backgroundColor: statusInfo.color + "15" }]}>
            <Feather name={statusInfo.icon as any} size={12} color={statusInfo.color} />
            <Text style={[styles.statusText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
          </View>
        </View>

        {/* Sub-tabs */}
        <View style={styles.tabBar}>
          {(["terminal", "guide", "adb"] as const).map((t) => {
            const labels = { terminal: "Terminal", guide: "Setup Guide", adb: "ADB Commands" };
            const active = t === tab;
            return (
              <Pressable
                key={t}
                onPress={() => { if (Platform.OS !== "web") Haptics.selectionAsync(); setTab(t); }}
                style={[styles.tabBtn, active && styles.tabBtnActive]}
              >
                <Text style={[styles.tabLabel, active && { color: C.tint }]}>{labels[t]}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Terminal Tab */}
      {tab === "terminal" && (
        <View style={styles.terminalContainer}>
          {/* Actions */}
          <View style={styles.termActions}>
            <Pressable onPress={checkShizuku} style={styles.termBtn}>
              <Feather name="refresh-cw" size={13} color={C.textMuted} />
              <Text style={styles.termBtnText}>Refresh</Text>
            </Pressable>
            {status === "no_permission" && (
              <Pressable onPress={requestPermission} style={[styles.termBtn, { borderColor: C.tint + "40" }]}>
                <Feather name="shield" size={13} color={C.tint} />
                <Text style={[styles.termBtnText, { color: C.tint }]}>Grant Permission</Text>
              </Pressable>
            )}
            <Pressable onPress={clearOutput} style={styles.termBtn}>
              <Feather name="trash-2" size={13} color={C.textMuted} />
              <Text style={styles.termBtnText}>Clear</Text>
            </Pressable>
          </View>

          {/* Quick commands */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickScroll} contentContainerStyle={styles.quickContent}>
            {QUICK_CMDS.map((c) => (
              <Pressable
                key={c}
                onPress={() => runCommand(c)}
                style={({ pressed }) => [styles.quickBtn, pressed && { opacity: 0.7 }]}
              >
                <Text style={styles.quickText}>{c}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Output */}
          <FlatList
            ref={listRef}
            data={output}
            keyExtractor={(item) => item.id}
            style={styles.outputList}
            contentContainerStyle={styles.outputContent}
            renderItem={({ item }) => (
              <Pressable onPress={() => Clipboard.setStringAsync(item.text)}>
                <Text style={[styles.outputLine, { color: getLineColor(item.type) }]}>
                  {item.text}
                </Text>
              </Pressable>
            )}
            showsVerticalScrollIndicator={false}
          />

          {/* Input */}
          <View style={[styles.inputRow, { paddingBottom: bottomPad + 90 }]}>
            <Text style={styles.prompt}>$</Text>
            <TextInput
              ref={inputRef}
              style={styles.termInput}
              value={cmd}
              onChangeText={setCmd}
              placeholder={status === "ready" ? "Enter command..." : "Shizuku not ready"}
              placeholderTextColor={C.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="send"
              onSubmitEditing={() => runCommand()}
              editable={!running}
            />
            {running ? (
              <Feather name="loader" size={16} color={C.tint} />
            ) : (
              <Pressable onPress={() => runCommand()} hitSlop={12}>
                <Feather name="send" size={16} color={cmd.trim() ? C.tint : C.textMuted} />
              </Pressable>
            )}
          </View>
        </View>
      )}

      {/* Setup Guide Tab */}
      {tab === "guide" && (
        <ScrollView contentContainerStyle={[styles.tabContent, { paddingBottom: bottomPad + 90 }]} showsVerticalScrollIndicator={false}>
          <View style={styles.shizukuBanner}>
            <Feather name="shield" size={20} color={C.tint} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>What is Shizuku?</Text>
              <Text style={styles.bannerDesc}>
                Shizuku lets apps use Android's system APIs with ADB-level permissions — without USB or root. Uses Android's built-in Wireless Debugging (Android 11+).
              </Text>
            </View>
          </View>

          {SHIZUKU_SETUP.map((step) => (
            <View key={step.id} style={styles.guideCard}>
              <View style={styles.guideHeader}>
                <View style={styles.guideStep}>
                  <Text style={styles.guideStepNum}>{step.step}</Text>
                </View>
                <Text style={styles.guideTitle}>{step.title}</Text>
              </View>
              <Text style={styles.guideDesc}>{step.description}</Text>
              {step.commands?.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => { Clipboard.setStringAsync(c.command); if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={styles.guideCmd}
                >
                  <Text style={styles.guideCmdText} selectable>{c.command}</Text>
                  <Feather name="copy" size={12} color={C.textMuted} />
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
      )}

      {/* ADB Commands Tab */}
      {tab === "adb" && (
        <ScrollView contentContainerStyle={[styles.tabContent, { paddingBottom: bottomPad + 90 }]} showsVerticalScrollIndicator={false}>
          {ADB_COMMANDS.map((section) => (
            <View key={section.id} style={styles.adbSection}>
              <Text style={styles.adbSectionTitle}>{section.title}</Text>
              {section.items.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    Clipboard.setStringAsync(item.command);
                    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    if (tab === "adb" && status === "ready") {
                      setTab("terminal");
                      setCmd(item.command);
                    }
                  }}
                  style={({ pressed }) => [styles.adbItem, pressed && { opacity: 0.8 }]}
                >
                  <View style={styles.adbLeft}>
                    <Text style={styles.adbLabel}>{item.label}</Text>
                    <Text style={styles.adbCmd} selectable numberOfLines={2}>{item.command}</Text>
                    {item.note && <Text style={styles.adbNote}>{item.note}</Text>}
                  </View>
                  <Feather name="copy" size={13} color={C.textMuted} />
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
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
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 4,
  },
  statusText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: C.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
    paddingVertical: 7,
  },
  tabBtnActive: {
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "30",
  },
  tabLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: C.textMuted,
  },

  // Terminal
  terminalContainer: { flex: 1 },
  termActions: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  termBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  termBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.textMuted,
  },
  quickScroll: { flexGrow: 0 },
  quickContent: {
    paddingHorizontal: 16,
    gap: 6,
    paddingBottom: 8,
  },
  quickBtn: {
    backgroundColor: C.codeBlock,
    borderWidth: 1,
    borderColor: C.codeBorder,
    borderRadius: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  quickText: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 11,
    color: C.tint + "cc",
  },
  outputList: {
    flex: 1,
    backgroundColor: C.codeBlock,
    marginHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.codeBorder,
  },
  outputContent: {
    padding: 12,
    gap: 2,
  },
  outputLine: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 12,
    lineHeight: 20,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
    backgroundColor: C.background,
  },
  prompt: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 16,
    color: C.tint,
    fontWeight: "700",
  },
  termInput: {
    flex: 1,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 13,
    color: C.text,
    paddingVertical: 8,
  },

  // Guide
  tabContent: { paddingHorizontal: 16, gap: 12 },
  shizukuBanner: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "20",
    borderRadius: 12,
    padding: 14,
    alignItems: "flex-start",
  },
  bannerTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.text,
    marginBottom: 4,
  },
  bannerDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 19,
  },
  guideCard: {
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    gap: 8,
  },
  guideHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  guideStep: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.tint + "20",
    borderWidth: 1,
    borderColor: C.tint + "40",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  guideStepNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: C.tint,
  },
  guideTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.text,
    flex: 1,
  },
  guideDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 19,
  },
  guideCmd: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    backgroundColor: C.codeBlock,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.codeBorder,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  guideCmdText: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 12,
    color: C.tint,
    flex: 1,
    lineHeight: 18,
  },

  // ADB
  adbSection: { gap: 6 },
  adbSectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: C.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  adbItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: C.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    padding: 12,
  },
  adbLeft: { flex: 1, gap: 3 },
  adbLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.textMuted,
  },
  adbCmd: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 12,
    color: C.tint,
    lineHeight: 18,
  },
  adbNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.textMuted,
    fontStyle: "italic",
  },
});
