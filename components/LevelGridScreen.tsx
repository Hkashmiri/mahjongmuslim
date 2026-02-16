import { useMemo } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { router } from "expo-router";
import { db } from "@/lib/db";
import { THEME } from "@/constants/theme";
import Stars from "@/components/Stars";
import { modeConfig } from "@/constants/gameData";

type Props = {
  mode: "alphabet" | "names";
  title: string;
  subtitle: string;
  maxLevel: number;
};

type Progress = {
  id: string;
  mode: string;
  level: number;
  stars: number;
};

export default function LevelGridScreen({
  mode,
  title,
  subtitle,
  maxLevel,
}: Props) {
  const { data } = db.useQuery({
    progress: {
      $: {
        where: { mode },
      },
    },
  });

  const progressMap = useMemo(() => {
    const map = new Map<number, Progress>();
    (data?.progress ?? []).forEach((entry) => {
      map.set(entry.level, entry as Progress);
    });
    return map;
  }, [data?.progress]);

  const totalStars = useMemo(() => {
    let total = 0;
    progressMap.forEach((entry) => {
      total += entry.stars ?? 0;
    });
    return total;
  }, [progressMap]);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>My levels</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>Stars</Text>
              <Text style={styles.statValue}>{totalStars}</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>Levels</Text>
              <Text style={styles.statValue}>{maxLevel}</Text>
            </View>
          </View>
        </View>

        <View style={styles.list}>
          {Array.from({ length: maxLevel }, (_, i) => i + 1).map((level) => {
            const progress = progressMap.get(level);
            const avatarSymbol =
              modeConfig[mode].symbols[(level - 1) % modeConfig[mode].symbols.length]?.arabic ??
              "✦";
            return (
              <Pressable
                key={`level-row-${mode}-${level}`}
                onPress={() =>
                  router.push({
                    pathname: `/(tabs)/${mode}/[level]`,
                    params: { level: String(level) },
                  })
                }
                style={({ pressed }) => [
                  styles.row,
                  pressed && { backgroundColor: "#FAFAFA" },
                ]}
              >
                <View style={styles.rowLeft}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{avatarSymbol}</Text>
                  </View>
                  <View>
                    <Text style={styles.rowTitle}>Level {level}</Text>
                    <View style={styles.rowMeta}>
                      <Stars count={progress?.stars ?? 0} size={12} />
                      <Text style={styles.rowMetaText}>
                        {progress?.stars ? `${progress.stars} stars` : "Not played yet"}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.rowRight}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.playButton,
                      pressed && { opacity: 0.7 },
                    ]}
                    onPress={() =>
                      router.push({
                        pathname: `/(tabs)/${mode}/[level]`,
                        params: { level: String(level) },
                      })
                    }
                  >
                    <Text style={styles.playText}>PLAY</Text>
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  topBar: {
    paddingTop: 52,
    paddingBottom: 14,
    paddingHorizontal: THEME.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
    alignItems: "center",
  },
  topTitle: {
    fontFamily: THEME.fonts.uiBold,
    fontSize: 18,
    color: "#3B3B3B",
  },
  scrollContent: {
    padding: THEME.spacing.lg,
    paddingBottom: 120,
  },
  header: {
    marginBottom: THEME.spacing.lg,
  },
  title: {
    fontFamily: THEME.fonts.uiBold,
    fontSize: 28,
    color: "#303030",
  },
  subtitle: {
    fontFamily: THEME.fonts.ui,
    fontSize: 14,
    color: "#8F8F8F",
    marginTop: 6,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  statPill: {
    backgroundColor: "#F5F5F5",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  statLabel: {
    fontFamily: THEME.fonts.ui,
    fontSize: 10,
    letterSpacing: 1,
    color: "#9B9B9B",
    textTransform: "uppercase",
  },
  statValue: {
    fontFamily: THEME.fonts.uiBold,
    fontSize: 16,
    color: "#2E2E2E",
  },
  list: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#EFEFEF",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 16,
  },
  rowRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    width: 86,
    flexShrink: 0,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F2F2F2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E3E3E3",
  },
  avatarText: {
    fontFamily: THEME.fonts.arabicBold,
    fontSize: 18,
    color: "#2C2C2C",
  },
  rowTitle: {
    fontFamily: THEME.fonts.uiBold,
    fontSize: 16,
    color: "#2E2E2E",
  },
  rowMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  rowMetaText: {
    fontFamily: THEME.fonts.ui,
    fontSize: 12,
    color: "#9B9B9B",
  },
  playButton: {
    backgroundColor: "#58CC02",
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    minWidth: 70,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#42A800",
  },
  playText: {
    fontFamily: THEME.fonts.uiBold,
    fontSize: 12,
    letterSpacing: 1,
    color: "#FFFFFF",
  },
});
