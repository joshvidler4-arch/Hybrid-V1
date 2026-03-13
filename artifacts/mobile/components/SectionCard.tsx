import React, { useState } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";

import Colors from "@/constants/colors";
import { CopyableCommand } from "./CopyableCommand";
import type { ScriptSection } from "@/constants/scriptData";

type Props = {
  section: ScriptSection;
  defaultOpen?: boolean;
};

const C = Colors.dark;

export function SectionCard({ section, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={({ pressed }) => [styles.header, pressed && { opacity: 0.8 }]}
      >
        <View style={styles.headerLeft}>
          <View style={[styles.stepBadge]}>
            <Text style={styles.stepNum}>{section.id.replace("step", "")}</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>{section.title}</Text>
            <Text style={styles.desc} numberOfLines={open ? undefined : 2}>
              {section.description}
            </Text>
          </View>
        </View>
        <Feather
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
          color={C.textMuted}
        />
      </Pressable>

      {open && (
        <View style={styles.body}>
          <View style={styles.divider} />
          {section.commands.map((cmd) => (
            <CopyableCommand
              key={cmd.id}
              command={cmd.command}
              label={cmd.label}
              note={cmd.note}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 12,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    gap: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    flex: 1,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "40",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 2,
  },
  stepNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: C.tint,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  desc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 19,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  body: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
});
