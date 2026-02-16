import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db";
import { THEME } from "@/constants/theme";
import { GameMode, symbolsForLevel } from "@/constants/gameData";
import Stars from "@/components/Stars";

type Tile = {
  id: string;
  symbol: string;
  english: string;
  matched: boolean;
};

type Props = {
  mode: GameMode;
  maxLevel: number;
  title: string;
};

export default function GameScreen({ mode, maxLevel, title }: Props) {
  const params = useLocalSearchParams<{ level?: string }>();
  const level = Math.min(
    Math.max(parseInt(params.level ?? "1", 10) || 1, 1),
    maxLevel
  );

  const { width } = useWindowDimensions();
  const columns = width >= 520 ? 5 : 4;
  const tileGap = 12;
  const tileSize = Math.floor(
    (width - THEME.spacing.lg * 2 - tileGap * (columns - 1)) / columns
  );

  const { data } = db.useQuery({
    progress: {
      $: {
        where: { mode, level },
      },
    },
  });

  const existingEntry = data?.progress?.[0];
  const existingStars = existingEntry?.stars ?? 0;

  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [moves, setMoves] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [gameState, setGameState] = useState<"playing" | "complete">("playing");
  const [earnedStars, setEarnedStars] = useState(0);

  const movesRef = useRef(0);
  const timeRef = useRef(0);
  const tilesRef = useRef<Tile[]>([]);

  useEffect(() => {
    movesRef.current = moves;
  }, [moves]);

  useEffect(() => {
    timeRef.current = timeElapsed;
  }, [timeElapsed]);

  useEffect(() => {
    tilesRef.current = tiles;
  }, [tiles]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (gameState === "playing") {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
        setTimeRemaining((prev) => Math.max(prev - 1, 0));
      }, 1000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [gameState]);

  const buildTiles = useCallback(() => {
    const levelSymbols = symbolsForLevel(mode, level);
    const pairs: Tile[] = [];
    levelSymbols.forEach((symbol) => {
      pairs.push({
        id: `${symbol.arabic}-${Math.random()}`,
        symbol: symbol.arabic,
        english: symbol.english,
        matched: false,
      });
      pairs.push({
        id: `${symbol.arabic}-${Math.random()}`,
        symbol: symbol.arabic,
        english: symbol.english,
        matched: false,
      });
    });
    for (let i = pairs.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    return pairs;
  }, [mode, level]);

  const startLevel = useCallback(() => {
    const nextTiles = buildTiles();
    setTiles(nextTiles);
    setSelected([]);
    setMatchedPairs(0);
    setMoves(0);
    setTimeElapsed(0);
    setTimeRemaining(60);
    setEarnedStars(0);
    setGameState("playing");
  }, [buildTiles]);

  useEffect(() => {
    startLevel();
  }, [startLevel]);

  const completeLevel = useCallback(() => {
    const totalPairs = tilesRef.current.length / 2;
    const perfectMoves = totalPairs;
    const goodMoves = totalPairs + 5;
    let stars = 1;
    if (movesRef.current <= perfectMoves) stars = 3;
    else if (movesRef.current <= goodMoves) stars = 2;

    const bestStars = Math.max(existingStars, stars);

    setEarnedStars(stars);
    setGameState("complete");

    const progressId = existingEntry?.id ?? uuidv4();
    db.transact(
      db.tx.progress[progressId].update({
        mode,
        level,
        stars: bestStars,
        moves: movesRef.current,
        time: timeRef.current,
        completed: true,
        updatedAt: Date.now(),
      })
    );
  }, [existingEntry?.id, existingStars, level, mode]);

  const handleTilePress = useCallback(
    (index: number) => {
      if (gameState !== "playing") return;
      if (tiles[index]?.matched) return;
      if (selected.includes(index)) return;
      if (selected.length >= 2) return;

      const nextSelected = [...selected, index];
      setSelected(nextSelected);

      if (nextSelected.length === 2) {
        const [first, second] = nextSelected;
        const nextMoves = movesRef.current + 1;
        setMoves(nextMoves);

        if (tiles[first].symbol === tiles[second].symbol) {
          setTimeout(() => {
            setTiles((prev) => {
              const updated = [...prev];
              updated[first] = { ...updated[first], matched: true };
              updated[second] = { ...updated[second], matched: true };
              return updated;
            });
            setSelected([]);
            setMatchedPairs((prev) => {
              const nextMatched = prev + 1;
              if (nextMatched === tilesRef.current.length / 2) {
                completeLevel();
              }
              return nextMatched;
            });
          }, 260);
        } else {
          setTimeout(() => {
            setSelected([]);
          }, 650);
        }
      }
    },
    [gameState, selected, tiles, completeLevel]
  );

  const canAdvance =
    Math.max(existingStars, earnedStars) === 3 && level < maxLevel;

  const totalPairs = tiles.length / 2;

  const timeProgress = timeRemaining / 60;
  const progressBarColor =
    timeRemaining <= 5 ? "#E53935" : timeRemaining <= 15 ? "#F4B400" : "#58CC02";

  useEffect(() => {
    if (gameState !== "playing") return;
    if (timeRemaining === 0) {
      completeLevel();
    }
  }, [gameState, timeRemaining, completeLevel]);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.replace(`/(tabs)/${mode}`)}
          style={styles.closeButton}
        >
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${timeProgress * 100}%`, backgroundColor: progressBarColor },
            ]}
          />
        </View>
      </View>

      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>{title}</Text>
        <Text style={styles.headerTitle}>Tap the matching pairs</Text>
        <Text style={styles.levelLabel}>Level {level}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.boardScroll}>
        <View style={[styles.board, { gap: tileGap }]}>
          {tiles.map((tile, index) => {
            const isSelected = selected.includes(index);
            const isMatched = tile.matched;
            return (
              <Pressable
                key={tile.id}
                onPress={() => handleTilePress(index)}
                style={[
                  styles.tile,
                  {
                    width: tileSize,
                    height: tileSize * 0.75,
                    backgroundColor: isSelected
                      ? "#E0F2FF"
                      : isMatched
                        ? "#F5F5F5"
                        : "#FFFFFF",
                    borderColor: isSelected ? "#7CC7F8" : "#E6E6E6",
                    opacity: isMatched ? 0.35 : 1,
                  },
                ]}
              >
                {!isMatched && (
                  <View style={styles.tileInner}>
                    <Text
                      style={[
                        styles.tileSymbol,
                        {
                          fontFamily:
                            mode === "alphabet"
                              ? THEME.fonts.arabicBold
                              : THEME.fonts.arabic,
                          fontSize: mode === "alphabet" ? 24 : 18,
                        },
                      ]}
                    >
                      {tile.symbol}
                    </Text>
                    <Text style={styles.tileEnglish}>{tile.english}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {gameState === "complete" && (
        <View style={styles.overlay}>
          <View style={styles.completeCard}>
            <Text style={styles.completeTitle}>Level Complete</Text>
            <Stars count={earnedStars} size={32} inactiveColor="#D9D0C3" />
            <View style={styles.completeStats}>
              <Text style={styles.completeStat}>Moves: {moves}</Text>
              <Text style={styles.completeStat}>
                Time: {Math.floor(timeElapsed / 60)}:
                {(timeElapsed % 60).toString().padStart(2, "0")}
              </Text>
              {existingStars > earnedStars && (
                <Text style={styles.completeStat}>
                  Best stars: {existingStars}
                </Text>
              )}
            </View>
            <View style={styles.completeButtons}>
              {canAdvance && (
                <Pressable
                  style={[styles.button, styles.buttonPrimary]}
                  onPress={() =>
                    router.replace({
                      pathname: `/(tabs)/${mode}/[level]`,
                      params: { level: String(level + 1) },
                    })
                  }
                >
                  <Text style={styles.buttonPrimaryText}>Next Level</Text>
                </Pressable>
              )}
              <Pressable
                style={[styles.button, styles.buttonOutline]}
                onPress={startLevel}
              >
                <Text style={styles.buttonOutlineText}>Replay</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.buttonOutline]}
                onPress={() => router.replace(`/(tabs)/${mode}`)}
              >
                <Text style={styles.buttonOutlineText}>Home</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  topBar: {
    paddingTop: 52,
    paddingHorizontal: THEME.spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    fontSize: 22,
    color: "#B0B0B0",
  },
  progressTrack: {
    flex: 1,
    height: 12,
    backgroundColor: "#E6E6E6",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#58CC02",
    borderRadius: 999,
  },
  header: {
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.lg,
    paddingBottom: THEME.spacing.md,
  },
  headerTitle: {
    fontFamily: THEME.fonts.uiBold,
    fontSize: 24,
    color: "#444444",
  },
  headerSubtitle: {
    fontFamily: THEME.fonts.ui,
    fontSize: 14,
    color: "#888888",
    marginTop: 4,
  },
  levelLabel: {
    fontFamily: THEME.fonts.ui,
    fontSize: 12,
    color: "#A0A0A0",
    marginTop: 6,
  },
  boardScroll: {
    padding: THEME.spacing.lg,
    paddingBottom: 140,
  },
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tile: {
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  tileSymbol: {
    color: "#111111",
    textAlign: "center",
  },
  tileInner: {
    alignItems: "center",
    gap: 4,
  },
  tileEnglish: {
    fontFamily: THEME.fonts.ui,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: "#111111",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(5,13,18,0.7)",
    alignItems: "center",
    justifyContent: "center",
    padding: THEME.spacing.lg,
  },
  completeCard: {
    backgroundColor: THEME.colors.cream,
    borderRadius: THEME.radii.lg,
    padding: THEME.spacing.xl,
    width: "100%",
    maxWidth: 380,
    alignItems: "center",
    gap: 16,
    ...THEME.shadow.card,
  },
  completeTitle: {
    fontFamily: THEME.fonts.uiBold,
    fontSize: 24,
    color: THEME.colors.ink,
    letterSpacing: 1,
  },
  completeStats: {
    alignItems: "center",
    gap: 4,
  },
  completeStat: {
    fontFamily: THEME.fonts.ui,
    fontSize: 14,
    color: THEME.colors.slate,
  },
  completeButtons: {
    width: "100%",
    gap: 10,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPrimary: {
    backgroundColor: THEME.colors.ink,
  },
  buttonPrimaryText: {
    fontFamily: THEME.fonts.uiBold,
    fontSize: 14,
    color: THEME.colors.cream,
    letterSpacing: 1,
  },
  buttonOutline: {
    borderWidth: 1,
    borderColor: THEME.colors.inkSoft,
    backgroundColor: "transparent",
  },
  buttonOutlineText: {
    fontFamily: THEME.fonts.ui,
    fontSize: 13,
    color: THEME.colors.ink,
    letterSpacing: 1,
  },
});
