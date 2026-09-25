import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { localDateKey, usePracticeProgress } from "@/lib/practice-progress";

export default function ProgressScreen() {
  const colors = useColors();
  const { streak, records, hydrated } = usePracticeProgress();
  const days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setHours(12, 0, 0, 0);
      date.setDate(today.getDate() - (6 - index));
      return {
        key: localDateKey(date),
        label: date.toLocaleDateString("en-US", { weekday: "narrow" }),
        completed: Boolean(records[localDateKey(date)]),
      };
    });
  }, [records]);
  const completedDays = days.filter((day) => day.completed).length;
  const recordValues = Object.values(records);
  const averageScore = recordValues.length
    ? Math.round((recordValues.reduce((sum, record) => sum + record.score, 0) / recordValues.length / 4) * 100)
    : 0;
  const minutes = recordValues.length * 2;

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>YOUR MOMENTUM</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>Keep the loop going.</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>Your practice history is saved on this device, so your progress stays with you.</Text>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.primary }]}>
            <Text style={styles.statValueLight}>{hydrated ? streak : "—"}</Text>
            <Text style={styles.statLabelLight}>DAY STREAK</Text>
            <Text style={styles.statCaptionLight}>Consecutive practice days</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{hydrated ? minutes : "—"}</Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>MINUTES</Text>
            <Text style={[styles.statCaption, { color: colors.muted }]}>{recordValues.length} saved session{recordValues.length === 1 ? "" : "s"}</Text>
          </View>
        </View>

        <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.panelHeader}>
            <Text style={[styles.panelTitle, { color: colors.foreground }]}>Last 7 days</Text>
            <Text style={[styles.panelMeta, { color: colors.primary }]}>{completedDays} of 7 days</Text>
          </View>
          <View style={styles.weekRow}>
            {days.map((day) => (
              <View key={day.key} style={styles.weekItem}>
                <View style={[styles.dayCircle, { backgroundColor: day.completed ? `${colors.primary}18` : colors.background, borderColor: day.completed ? colors.primary : colors.border }]}>
                  <Text style={[styles.dayMark, { color: day.completed ? colors.primary : colors.muted }]}>{day.completed ? "✓" : "·"}</Text>
                </View>
                <Text style={[styles.weekDay, { color: colors.muted }]}>{day.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Skill snapshot</Text>
        <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SkillRow label="Understanding score" score={recordValues.length ? `${averageScore}%` : "—"} progress={averageScore / 100} color={colors.success} colors={colors} />
          <SkillRow label="Lessons completed" score={`${recordValues.length}`} progress={Math.min(recordValues.length / 7, 1)} color={colors.primary} colors={colors} />
          <SkillRow label="Goal for this week" score={`${completedDays}/7`} progress={completedDays / 7} color={colors.warning} colors={colors} />
        </View>

        <View style={[styles.quoteCard, { backgroundColor: `${colors.primary}12` }]}>
          <Text style={[styles.quote, { color: colors.foreground }]}>“You don’t need to understand every word to understand the story.”</Text>
          <Text style={[styles.quoteCaption, { color: colors.primary }]}>LISTENLOOP NOTE</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function SkillRow({ label, score, progress, color, colors }: { label: string; score: string; progress: number; color: string; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={styles.skillRow}>
      <View style={styles.skillHeader}>
        <Text style={[styles.skillLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.skillScore, { color }]}>{score}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.background }]}>
        <View style={[styles.fill, { width: `${Math.max(0, Math.min(progress, 1)) * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 18, paddingBottom: 38, gap: 18 },
  eyebrow: { fontSize: 11, fontWeight: "900", letterSpacing: 1.5 },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -0.8, marginTop: -7 },
  subtitle: { fontSize: 14, lineHeight: 21, marginTop: -9, maxWidth: 340 },
  statsRow: { flexDirection: "row", gap: 12 },
  statCard: { flex: 1, borderRadius: 20, padding: 17, minHeight: 132 },
  statValueLight: { color: "#FFFFFF", fontSize: 38, lineHeight: 43, fontWeight: "800" },
  statLabelLight: { color: "#FFFFFFCC", fontSize: 10, fontWeight: "900", letterSpacing: 1.1, marginTop: 3 },
  statCaptionLight: { color: "#FFFFFFCC", fontSize: 11, marginTop: 13 },
  statValue: { fontSize: 38, lineHeight: 43, fontWeight: "800" },
  statLabel: { fontSize: 10, fontWeight: "900", letterSpacing: 1.1, marginTop: 3 },
  statCaption: { fontSize: 11, marginTop: 13 },
  panel: { borderRadius: 20, borderWidth: 1, padding: 17 },
  panelHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  panelTitle: { fontSize: 16, fontWeight: "800" },
  panelMeta: { fontSize: 12, fontWeight: "800" },
  weekRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 19 },
  weekItem: { alignItems: "center", gap: 7 },
  dayCircle: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  dayMark: { fontSize: 15, fontWeight: "900" },
  weekDay: { fontSize: 10, fontWeight: "800" },
  sectionTitle: { fontSize: 18, fontWeight: "800", marginTop: 2 },
  skillRow: { marginBottom: 16 },
  skillHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  skillLabel: { fontSize: 13, fontWeight: "700" },
  skillScore: { fontSize: 13, fontWeight: "900" },
  track: { height: 8, borderRadius: 6, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 6 },
  quoteCard: { borderRadius: 20, padding: 18, marginTop: 2 },
  quote: { fontSize: 16, lineHeight: 24, fontWeight: "700" },
  quoteCaption: { fontSize: 10, fontWeight: "900", letterSpacing: 1.1, marginTop: 13 },
});
