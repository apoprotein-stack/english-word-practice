import { beforeEach, describe, expect, it, vi } from "vitest";

import { ADVANCED_DAILY_GOAL, ADVANCED_DAILY_NEW_WORDS, ADVANCED_DAILY_REVIEW_WORDS, AUTO_PLAY_SEQUENCE, CEFR_LEVELS, DAILY_GOAL, DAILY_NEW_WORDS, DAILY_REVIEW_WORDS, PRACTICE_CYCLES, PRACTICE_DAILY_GOAL, PRACTICE_MODE_DESCRIPTIONS, PRACTICE_MODE_LABELS, QUESTIONS, STAGES, VOCABULARY_MILESTONE, VOCABULARY_TOPICS, getDailyPlanConfig, getDailyWordPlan, getPracticeSentences, getPracticeWordPlan, getQuestionsForStage, getSpeechFallbackDuration, getVocabularyProgress, matchesVocabularyQuery, normalizeVocabularyQuery, scoreAnswers } from "../lib/word-practice";
import { localDateKey } from "../lib/date-keys";
import { DEFAULT_LEARNING_RECORD, LEARNING_STORAGE_KEY, loadLearningRecord, saveLearningRecord } from "../lib/learning-storage";

const storage = new Map<string, string>();
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: async (key: string) => storage.get(key) ?? null,
    setItem: async (key: string, value: string) => { storage.set(key, value); },
  },
}));

beforeEach(() => storage.clear());

describe("Wordly learning stages", () => {
  it("sets a twenty-word daily goal with an even new-review split", () => {
    expect(DAILY_GOAL).toBe(20);
    expect(DAILY_NEW_WORDS).toBe(10);
    expect(DAILY_REVIEW_WORDS).toBe(10);
  });

  it("upgrades the daily plan after one hundred learned words", () => {
    expect(getDailyPlanConfig(VOCABULARY_MILESTONE - 1)).toMatchObject({ newWords: DAILY_NEW_WORDS, reviewWords: DAILY_REVIEW_WORDS, goal: DAILY_GOAL, milestoneReached: false });
    expect(getDailyPlanConfig(VOCABULARY_MILESTONE)).toMatchObject({ newWords: ADVANCED_DAILY_NEW_WORDS, reviewWords: ADVANCED_DAILY_REVIEW_WORDS, goal: ADVANCED_DAILY_GOAL, milestoneReached: true });
    const plan = getDailyWordPlan("beginner", new Date(2026, 8, 29), Array.from({ length: VOCABULARY_MILESTONE }, (_, index) => `learned-${index}`));
    expect(plan.newWords.length).toBeLessThanOrEqual(ADVANCED_DAILY_NEW_WORDS);
    expect(plan.reviewWords.length).toBeLessThanOrEqual(ADVANCED_DAILY_REVIEW_WORDS);
  });

  it("reports learned and remaining vocabulary through the 100-word milestone", () => {
    expect(getVocabularyProgress(20)).toEqual({ learned: 20, remaining: 80, percent: 20, milestoneReached: false });
    expect(getVocabularyProgress(125)).toEqual({ learned: 100, remaining: 0, percent: 100, milestoneReached: true });
  });

  it("uses an automatic sequence without waiting for spoken responses", () => {
    expect(AUTO_PLAY_SEQUENCE).toEqual(["preview", "spell", "syllable", "example"]);
    expect(AUTO_PLAY_SEQUENCE).not.toContain("speak");
  });

  it("defines the three selectable practice modes and two playback cycles", () => {
    expect(Object.keys(PRACTICE_MODE_LABELS)).toEqual(["autoWord", "autoWordSentence", "speakingTest"]);
    expect(Object.values(PRACTICE_MODE_DESCRIPTIONS)).toHaveLength(3);
    expect(PRACTICE_DAILY_GOAL).toBe(20);
    expect(PRACTICE_CYCLES).toBe(2);
  });

  it("always returns a twenty-word shared practice plan", () => {
    const plan = getPracticeWordPlan("beginner", new Date(2026, 8, 29));
    expect(plan).toHaveLength(PRACTICE_DAILY_GOAL);
    expect(new Set(plan.map((word) => word.word)).size).toBe(PRACTICE_DAILY_GOAL);
    expect(plan.every((word) => word.stage === "beginner")).toBe(true);
  });

  it("provides three application sentences for sentence mode", () => {
    const question = QUESTIONS.find((item) => item.word === "curious");
    expect(question).toBeTruthy();
    const sentences = question && getPracticeSentences(question);
    expect(sentences).toHaveLength(3);
    expect(sentences?.every((sentence) => sentence.english.length > 20 && sentence.translation.length > 5)).toBe(true);
  });

  it("allows Chinese translations with four or five characters to finish speaking", () => {
    expect(getSpeechFallbackDuration("好奇的", "zh-TW", 1)).toBeGreaterThanOrEqual(1800);
    expect(getSpeechFallbackDuration("令人屏息的", "zh-TW", 1)).toBeGreaterThan(getSpeechFallbackDuration("好奇的", "zh-TW", 1));
  });

  it("defines the four requested learning stages", () => {
    expect(STAGES.map((stage) => stage.id)).toEqual(["beginner", "intermediate", "advanced", "expert"]);
    expect(STAGES.map((stage) => stage.wordCount)).toEqual([2000, 5000, 9000, 15000]);
    expect(STAGES.map((stage) => stage.description)).toEqual(["國中會考 · 常用字 2,000", "高中學測 · 常用字 5,000", "全民英檢中高階 · 常用字 9,000", "全民英檢高階 · 常用字 15,000"]);
  });

  it("keeps words grouped by stage", () => {
    expect(getQuestionsForStage("beginner").length).toBeGreaterThanOrEqual(10);
    expect(getQuestionsForStage("intermediate").length).toBeGreaterThanOrEqual(10);
    expect(getQuestionsForStage("advanced").length).toBeGreaterThanOrEqual(10);
    expect(getQuestionsForStage("expert").length).toBeGreaterThanOrEqual(10);
    expect(QUESTIONS.every((question) => question.example && question.pronunciation)).toBe(true);
  });

  it("reuses stable stage indexes instead of rescanning the full bank", () => {
    expect(getQuestionsForStage("beginner")).toBe(getQuestionsForStage("beginner"));
    expect(getQuestionsForStage("beginner").every((question) => question.stage === "beginner")).toBe(true);
  });

  it("matches cached search text without changing search semantics", () => {
    const query = normalizeVocabularyQuery("  RESILIENT ");
    const resilient = QUESTIONS.find((question) => question.word === "resilient");
    const unrelated = QUESTIONS.find((question) => question.word === "ubiquitous");
    expect(resilient && matchesVocabularyQuery(resilient, query, true)).toBe(true);
    expect(unrelated && matchesVocabularyQuery(unrelated, query, true)).toBe(false);
    expect(resilient && matchesVocabularyQuery(resilient, "  RESILIENT ")).toBe(true);
  });

  it("ships the full cumulative vocabulary tiers", () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(15000);
    expect(getQuestionsForStage("beginner").length).toBeGreaterThanOrEqual(2000);
    expect(getQuestionsForStage("intermediate").length).toBeGreaterThanOrEqual(3000);
    expect(getQuestionsForStage("advanced").length).toBeGreaterThanOrEqual(4000);
    expect(getQuestionsForStage("expert").length).toBeGreaterThanOrEqual(6000);
  });

  it("provides filter metadata for every vocabulary entry", () => {
    expect(QUESTIONS.every((question) => CEFR_LEVELS.includes(question.cefr))).toBe(true);
    expect(QUESTIONS.every((question) => VOCABULARY_TOPICS.includes(question.topic))).toBe(true);
    expect(new Set(QUESTIONS.map((question) => question.partOfSpeech)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(QUESTIONS.map((question) => question.topic)).size).toBeGreaterThanOrEqual(5);
  });

  it("can supply twenty new words in the 35-word plan", () => {
    const learnedExpertWords = getQuestionsForStage("expert").slice(0, 15).map((word) => word.word);
    const learnedWords = [...learnedExpertWords, ...Array.from({ length: 85 }, (_, index) => `learned-${index}`)];
    const plan = getDailyWordPlan("expert", new Date(2026, 8, 29), learnedWords);
    expect(plan.newWords).toHaveLength(20);
    expect(plan.reviewWords).toHaveLength(15);
    expect(new Set(plan.newWords.map((word) => word.word)).size).toBe(20);
    expect(new Set(plan.reviewWords.map((word) => word.word)).size).toBe(15);
  });

  it("scores matching answers by position", () => {
    expect(scoreAnswers(["curious", "wrong", "ambiguous"])).toBe(1);
    expect(scoreAnswers([])).toBe(0);
  });

  it("creates a date-based new and review word plan", () => {
    const plan = getDailyWordPlan("beginner", new Date(2026, 8, 29));
    expect(plan.newWords.every((word) => word.stage === "beginner")).toBe(true);
    expect(plan.reviewWords.every((word) => word.stage === "beginner")).toBe(true);
    expect(plan.newWords.length).toBeLessThanOrEqual(DAILY_NEW_WORDS);
    expect(plan.reviewWords.length).toBeLessThanOrEqual(DAILY_REVIEW_WORDS);
    const afterLearning = getDailyWordPlan("beginner", new Date(2026, 8, 29), ["curious"]);
    expect(afterLearning.reviewWords.map((word) => word.word)).toContain("curious");
    expect(afterLearning.newWords.map((word) => word.word)).not.toContain("curious");
  });

  it("persists a learning record through the storage adapter", async () => {
    const record = { ...DEFAULT_LEARNING_RECORD, todayWords: 3, totalWords: 3, lastDate: localDateKey() };
    await saveLearningRecord(record);
    expect(storage.has(LEARNING_STORAGE_KEY)).toBe(true);
    await expect(loadLearningRecord()).resolves.toMatchObject({ todayWords: 3, totalWords: 3 });
  });
});
