import { localDayNumber } from "./date-keys";
import { GENERATED_VOCABULARY } from "./vocabulary-bank.generated";

export type StageId = "beginner" | "intermediate" | "advanced" | "expert";
export type PracticeMode = "autoWord" | "autoWordSentence" | "speakingTest";
export const PRACTICE_DAILY_GOAL = 20;
export const PRACTICE_CYCLES = 2;
export const PRACTICE_MODE_LABELS: Record<PracticeMode, string> = {
  autoWord: "自動單字模式",
  autoWordSentence: "自動單字＋造句模式",
  speakingTest: "口語測試模式",
};
export const PRACTICE_MODE_DESCRIPTIONS: Record<PracticeMode, string> = {
  autoWord: "發音 → 拼字 → 中文含意，自動完成不等待回應",
  autoWordSentence: "單字流程後，再播放 3 句實際應用例句",
  speakingTest: "先聽 3 個階段，再回答並確認是否正確",
};
export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type VocabularyTopic = "everyday" | "academic" | "travel" | "work" | "education" | "technology" | "health" | "nature" | "society";
export const CEFR_LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const VOCABULARY_TOPICS: VocabularyTopic[] = ["everyday", "academic", "travel", "work", "education", "technology", "health", "nature", "society"];
export const VOCABULARY_TOPIC_LABELS: Record<VocabularyTopic, string> = {
  everyday: "日常生活", academic: "學術閱讀", travel: "旅行交通", work: "職場商務", education: "學校教育",
  technology: "科技數位", health: "健康生活", nature: "自然環境", society: "社會公共",
};
export const DAILY_NEW_WORDS = 10;
export const DAILY_REVIEW_WORDS = 10;
export const DAILY_GOAL = DAILY_NEW_WORDS + DAILY_REVIEW_WORDS;
export const ADVANCED_DAILY_NEW_WORDS = 20;
export const ADVANCED_DAILY_REVIEW_WORDS = 15;
export const ADVANCED_DAILY_GOAL = ADVANCED_DAILY_NEW_WORDS + ADVANCED_DAILY_REVIEW_WORDS;
export const VOCABULARY_MILESTONE = 100;
export const MAX_DAILY_GOAL = ADVANCED_DAILY_GOAL;
export const AUTO_PLAY_SEQUENCE = ["preview", "spell", "syllable", "example"] as const;

export type VocabularyProgress = { learned: number; remaining: number; percent: number; milestoneReached: boolean };

export function getVocabularyProgress(learnedCount: number): VocabularyProgress {
  const learned = Math.max(0, Math.min(Math.floor(learnedCount), VOCABULARY_MILESTONE));
  return {
    learned,
    remaining: VOCABULARY_MILESTONE - learned,
    percent: Math.round((learned / VOCABULARY_MILESTONE) * 100),
    milestoneReached: learned >= VOCABULARY_MILESTONE,
  };
}

export type DailyPlanConfig = { newWords: number; reviewWords: number; goal: number; milestoneReached: boolean };

export function getDailyPlanConfig(learnedCount: number): DailyPlanConfig {
  const milestoneReached = learnedCount >= VOCABULARY_MILESTONE;
  return milestoneReached
    ? { newWords: ADVANCED_DAILY_NEW_WORDS, reviewWords: ADVANCED_DAILY_REVIEW_WORDS, goal: ADVANCED_DAILY_GOAL, milestoneReached }
    : { newWords: DAILY_NEW_WORDS, reviewWords: DAILY_REVIEW_WORDS, goal: DAILY_GOAL, milestoneReached };
}

export function getSpeechFallbackDuration(text: string, language = "en-US", rate = 1): number {
  const isChinese = language.toLowerCase().startsWith("zh");
  const millisecondsPerCharacter = isChinese ? 480 : 95;
  const minimum = isChinese ? 1800 : 1500;
  return Math.max(minimum, Math.min(12000, Math.round((text.length * millisecondsPerCharacter) / Math.max(rate, 0.5))));
}

export type Stage = { id: StageId; name: string; english: string; description: string; wordCount: number; color: string };

export const STAGES: Stage[] = [
  { id: "beginner", name: "初階", english: "Beginner", description: "國中會考 · 常用字 2,000", wordCount: 2000, color: "#2A9D8F" },
  { id: "intermediate", name: "中階", english: "Intermediate", description: "高中學測 · 常用字 5,000", wordCount: 5000, color: "#E9A23B" },
  { id: "advanced", name: "高階", english: "Advanced", description: "全民英檢中高階 · 常用字 9,000", wordCount: 9000, color: "#E86A54" },
  { id: "expert", name: "專家", english: "Expert", description: "全民英檢高階 · 常用字 15,000", wordCount: 15000, color: "#7D5CBE" },
];

export type Question = {
  word: string;
  pronunciation: string;
  partOfSpeech: string;
  definition: string;
  translation: string;
  example: string;
  stage: StageId;
  cefr: CEFRLevel;
  topic: VocabularyTopic;
};

export function getPracticeWordPlan(stage: StageId, date = new Date(), learnedWords: string[] = []): Question[] {
  const daily = getDailyWordPlan(stage, date, learnedWords);
  const selected = [...daily.newWords.slice(0, 10), ...daily.reviewWords.slice(0, 10)];
  if (selected.length >= PRACTICE_DAILY_GOAL) return selected.slice(0, PRACTICE_DAILY_GOAL);
  const used = new Set(selected.map((item) => item.word));
  const pool = getQuestionsForStage(stage).filter((item) => !used.has(item.word));
  return [...selected, ...pool].slice(0, PRACTICE_DAILY_GOAL);
}

export type PracticeSentence = { english: string; translation: string };

/** Hand-edited, natural examples for the most frequently practised words. */
export const CURATED_PRACTICE_SENTENCES: Record<string, PracticeSentence[]> = {
  curious: [
    { english: "My curious daughter asked why the moon changes shape.", translation: "我好奇的女兒問月亮為什麼會改變形狀。" },
    { english: "If you are curious about the answer, look it up together with a friend.", translation: "如果你對答案感到好奇，就和朋友一起查查看。" },
    { english: "Curious people often discover interesting ideas in ordinary places.", translation: "好奇的人常常能在平凡的地方發現有趣的想法。" },
  ],
  journey: [
    { english: "Our journey through the mountains took three days.", translation: "我們穿越山區的旅程花了三天。" },
    { english: "Learning a language is a journey, not a race.", translation: "學習語言是一段旅程，而不是一場競賽。" },
    { english: "We stopped for coffee halfway through the journey.", translation: "旅程進行到一半時，我們停下來喝咖啡。" },
  ],
  achieve: [
    { english: "With steady practice, you can achieve your English goals.", translation: "透過持續練習，你可以達成英文學習目標。" },
    { english: "She achieved a personal best in the final race.", translation: "她在最後一場比賽中創下個人最佳成績。" },
    { english: "Small daily actions help us achieve big results over time.", translation: "每天的小行動能幫助我們隨著時間達成大成果。" },
  ],
  benefit: [
    { english: "One benefit of walking to work is having more energy in the morning.", translation: "走路上班的好處之一，是早上會更有精神。" },
    { english: "You will benefit from reviewing new words before bed.", translation: "睡前複習新單字會讓你受益。" },
    { english: "The course offers practical benefits for busy learners.", translation: "這門課程能為忙碌的學習者帶來實際好處。" },
  ],
  confident: [
    { english: "She felt confident enough to speak up during the meeting.", translation: "她有足夠的自信在會議中發言。" },
    { english: "A little preparation can make you more confident before an interview.", translation: "事前做些準備能讓你在面試前更有自信。" },
    { english: "He sounded confident even though the question was difficult.", translation: "即使問題很難，他聽起來仍然很有自信。" },
  ],
  discover: [
    { english: "We discovered a quiet café near the train station.", translation: "我們在火車站附近發現了一間安靜的咖啡館。" },
    { english: "Traveling gives you a chance to discover new parts of yourself.", translation: "旅行讓你有機會發現自己嶄新的一面。" },
    { english: "I discovered that listening every day improved my pronunciation.", translation: "我發現每天聽英文能改善我的發音。" },
  ],
  effort: [
    { english: "Your effort will become visible when you look back after a month.", translation: "一個月後回頭看時，你會看見自己的努力成果。" },
    { english: "The project succeeded because everyone made an honest effort.", translation: "這個專案成功了，因為每個人都付出了真心的努力。" },
    { english: "Even a small effort is better than giving up completely.", translation: "即使是小小的努力，也比完全放棄好。" },
  ],
  improve: [
    { english: "Reading short articles can improve both your vocabulary and your confidence.", translation: "閱讀短文能同時改善你的詞彙量與自信。" },
    { english: "I listen to the recording again to improve my pronunciation.", translation: "我會再聽一次錄音來改善發音。" },
    { english: "The best way to improve is to practise a little every day.", translation: "進步最好的方法，就是每天練習一點。" },
  ],
  prepare: [
    { english: "Please prepare a few questions before the workshop.", translation: "請在工作坊前準備幾個問題。" },
    { english: "She prepared a healthy lunch for the long trip.", translation: "她為漫長的旅程準備了健康的午餐。" },
    { english: "Taking notes helps me prepare for the weekly review.", translation: "做筆記能幫助我準備每週複習。" },
  ],
  resilient: [
    { english: "Resilient people learn from setbacks instead of hiding from them.", translation: "有韌性的人會從挫折中學習，而不是逃避挫折。" },
    { english: "The small business stayed resilient during a difficult year.", translation: "這間小企業在艱難的一年裡依然保持韌性。" },
    { english: "Her resilient attitude helped the team recover quickly.", translation: "她堅韌的態度幫助團隊迅速恢復。" },
  ],
  accurate: [
    { english: "Please make sure the address is accurate before you send the package.", translation: "寄出包裹前，請確認地址正確。" },
    { english: "An accurate summary should include the main idea and the key details.", translation: "準確的摘要應包含主旨與重要細節。" },
    { english: "The weather app was surprisingly accurate this morning.", translation: "今天早上的天氣 App 準確得令人驚訝。" },
  ],
  efficient: [
    { english: "Writing a short to-do list is an efficient way to plan your morning.", translation: "寫一張簡短的待辦清單，是規劃早晨的有效方法。" },
    { english: "The new system makes it more efficient to share files.", translation: "新系統讓分享檔案變得更有效率。" },
    { english: "She found an efficient route that avoided the traffic.", translation: "她找到了一條避開塞車的高效率路線。" },
  ],
};

export function getPracticeSentences(question: Question): PracticeSentence[] {
  return CURATED_PRACTICE_SENTENCES[question.word] ?? [
    { english: question.example, translation: `這個例句示範「${question.word}」在自然語境中的用法。` },
    { english: `I used the word “${question.word}” in a sentence about my daily life.`, translation: `我用「${question.word}」造了一個和日常生活有關的句子。` },
    { english: `Try using “${question.word}” when you talk about your own experience.`, translation: `談到自己的經驗時，試著使用「${question.word}」。` },
  ];
}

const CURATED_QUESTIONS: Array<Omit<Question, "cefr" | "topic">> = [
  { word: "curious", pronunciation: "/ˈkjʊəriəs/", partOfSpeech: "adjective", definition: "wanting to know or learn something", translation: "好奇的", example: "Curious learners ask better questions.", stage: "beginner" },
  { word: "journey", pronunciation: "/ˈdʒɜːni/", partOfSpeech: "noun", definition: "an act of travelling from one place to another", translation: "旅程；旅途", example: "Learning English is a rewarding journey.", stage: "beginner" },
  { word: "achieve", pronunciation: "/əˈtʃiːv/", partOfSpeech: "verb", definition: "to succeed in doing or getting something", translation: "達成；實現", example: "She worked hard to achieve her goal.", stage: "beginner" },
  { word: "benefit", pronunciation: "/ˈbenɪfɪt/", partOfSpeech: "noun", definition: "an advantage or helpful result", translation: "益處；好處", example: "Daily practice has a clear benefit.", stage: "beginner" },
  { word: "confident", pronunciation: "/ˈkɒnfɪdənt/", partOfSpeech: "adjective", definition: "feeling sure about your ability", translation: "有自信的", example: "He feels confident before the interview.", stage: "beginner" },
  { word: "discover", pronunciation: "/dɪˈskʌvə(r)/", partOfSpeech: "verb", definition: "to find something for the first time", translation: "發現；發掘", example: "We discovered a quiet park nearby.", stage: "beginner" },
  { word: "effort", pronunciation: "/ˈefət/", partOfSpeech: "noun", definition: "the energy used to do something", translation: "努力；心力", example: "Your effort will improve your English.", stage: "beginner" },
  { word: "familiar", pronunciation: "/fəˈmɪliə(r)/", partOfSpeech: "adjective", definition: "well known from experience", translation: "熟悉的", example: "The new word soon became familiar.", stage: "beginner" },
  { word: "improve", pronunciation: "/ɪmˈpruːv/", partOfSpeech: "verb", definition: "to become better or make something better", translation: "改善；進步", example: "Reading can improve your vocabulary.", stage: "beginner" },
  { word: "notice", pronunciation: "/ˈnəʊtɪs/", partOfSpeech: "verb", definition: "to see or become aware of something", translation: "注意到", example: "Did you notice the spelling pattern?", stage: "beginner" },
  { word: "prepare", pronunciation: "/prɪˈpeə(r)/", partOfSpeech: "verb", definition: "to make ready for something", translation: "準備", example: "She prepared for the English test.", stage: "beginner" },
  { word: "resilient", pronunciation: "/rɪˈzɪliənt/", partOfSpeech: "adjective", definition: "able to recover quickly from difficulties", translation: "有韌性的", example: "She stayed resilient after missing her flight.", stage: "intermediate" },
  { word: "breathtaking", pronunciation: "/ˈbreθteɪkɪŋ/", partOfSpeech: "adjective", definition: "extremely beautiful or impressive", translation: "令人屏息的", example: "The view from the mountain was breathtaking.", stage: "intermediate" },
  { word: "accurate", pronunciation: "/ˈækjərət/", partOfSpeech: "adjective", definition: "correct and without mistakes", translation: "準確的", example: "Accurate notes make review easier.", stage: "intermediate" },
  { word: "adapt", pronunciation: "/əˈdæpt/", partOfSpeech: "verb", definition: "to change to suit a new situation", translation: "適應；調整", example: "Good learners adapt their study plan.", stage: "intermediate" },
  { word: "attitude", pronunciation: "/ˈætɪtjuːd/", partOfSpeech: "noun", definition: "the way you think or feel about something", translation: "態度；看法", example: "A positive attitude helps during practice.", stage: "intermediate" },
  { word: "consume", pronunciation: "/kənˈsjuːm/", partOfSpeech: "verb", definition: "to use, eat, or drink something", translation: "消耗；消費", example: "The project consumed most of the budget.", stage: "intermediate" },
  { word: "efficient", pronunciation: "/ɪˈfɪʃənt/", partOfSpeech: "adjective", definition: "working well without wasting time or resources", translation: "有效率的", example: "This is an efficient way to review words.", stage: "intermediate" },
  { word: "estimate", pronunciation: "/ˈestɪmeɪt/", partOfSpeech: "verb", definition: "to make a careful guess about an amount", translation: "估計；估算", example: "Can you estimate the travel time?", stage: "intermediate" },
  { word: "maintain", pronunciation: "/meɪnˈteɪn/", partOfSpeech: "verb", definition: "to keep something at the same level or condition", translation: "維持；保養", example: "Short reviews maintain long-term memory.", stage: "intermediate" },
  { word: "obvious", pronunciation: "/ˈɒbviəs/", partOfSpeech: "adjective", definition: "easy to see or understand", translation: "明顯的", example: "The answer became obvious after the example.", stage: "intermediate" },
  { word: "respond", pronunciation: "/rɪˈspɒnd/", partOfSpeech: "verb", definition: "to answer or react to something", translation: "回應；反應", example: "Please respond in a complete sentence.", stage: "intermediate" },
  { word: "ambiguous", pronunciation: "/æmˈbɪɡjuəs/", partOfSpeech: "adjective", definition: "having more than one possible meaning", translation: "模稜兩可的", example: "The contract used ambiguous language.", stage: "advanced" },
  { word: "contemplate", pronunciation: "/ˈkɒntəmpleɪt/", partOfSpeech: "verb", definition: "to think carefully about something", translation: "仔細思考", example: "Take time to contemplate your next step.", stage: "advanced" },
  { word: "coherent", pronunciation: "/kəʊˈhɪərənt/", partOfSpeech: "adjective", definition: "clear and logically connected", translation: "連貫的；有條理的", example: "She gave a coherent explanation.", stage: "advanced" },
  { word: "derive", pronunciation: "/dɪˈraɪv/", partOfSpeech: "verb", definition: "to get something from a source", translation: "取得；源自", example: "Many words derive from older languages.", stage: "advanced" },
  { word: "diminish", pronunciation: "/dɪˈmɪnɪʃ/", partOfSpeech: "verb", definition: "to become or make something smaller or less", translation: "減少；削弱", example: "Regular practice can diminish test anxiety.", stage: "advanced" },
  { word: "evaluate", pronunciation: "/ɪˈvæljueɪt/", partOfSpeech: "verb", definition: "to judge the quality or value of something", translation: "評估；評價", example: "Teachers evaluate progress over time.", stage: "advanced" },
  { word: "implicit", pronunciation: "/ɪmˈplɪsɪt/", partOfSpeech: "adjective", definition: "suggested without being directly stated", translation: "含蓄的；暗示的", example: "The message contained an implicit warning.", stage: "advanced" },
  { word: "inevitable", pronunciation: "/ɪnˈevɪtəbl/", partOfSpeech: "adjective", definition: "certain to happen", translation: "不可避免的", example: "Mistakes are inevitable when learning.", stage: "advanced" },
  { word: "justify", pronunciation: "/ˈdʒʌstɪfaɪ/", partOfSpeech: "verb", definition: "to give a good reason for something", translation: "證明合理；辯護", example: "Can you justify your conclusion?", stage: "advanced" },
  { word: "subsequent", pronunciation: "/ˈsʌbsɪkwənt/", partOfSpeech: "adjective", definition: "happening after something else", translation: "隨後的；後來的", example: "Subsequent lessons build on this idea.", stage: "advanced" },
  { word: "ephemeral", pronunciation: "/ɪˈfemərəl/", partOfSpeech: "adjective", definition: "lasting for a very short time", translation: "短暫的；瞬息的", example: "Fame can be beautiful but ephemeral.", stage: "expert" },
  { word: "juxtapose", pronunciation: "/ˌdʒʌkstəˈpəʊz/", partOfSpeech: "verb", definition: "to place different things together to compare them", translation: "並置；對照", example: "The exhibit juxtaposes old and new ideas.", stage: "expert" },
  { word: "ameliorate", pronunciation: "/əˈmiːliəreɪt/", partOfSpeech: "verb", definition: "to make a difficult situation better", translation: "改善；緩和", example: "The policy aims to ameliorate inequality.", stage: "expert" },
  { word: "circumstantial", pronunciation: "/ˌsɜːkəmˈstænʃəl/", partOfSpeech: "adjective", definition: "related to the conditions of a situation", translation: "情況的；環境造成的", example: "The evidence was circumstantial rather than direct.", stage: "expert" },
  { word: "conundrum", pronunciation: "/kəˈnʌndrəm/", partOfSpeech: "noun", definition: "a confusing and difficult problem", translation: "難題；困境", example: "The team faced a complex ethical conundrum.", stage: "expert" },
  { word: "disseminate", pronunciation: "/dɪˈsemɪneɪt/", partOfSpeech: "verb", definition: "to spread information widely", translation: "傳播；散布", example: "The report helps disseminate reliable information.", stage: "expert" },
  { word: "exacerbate", pronunciation: "/ɪɡˈzæsəbeɪt/", partOfSpeech: "verb", definition: "to make a problem or situation worse", translation: "加劇；惡化", example: "Poor communication may exacerbate the conflict.", stage: "expert" },
  { word: "meticulous", pronunciation: "/məˈtɪkjələs/", partOfSpeech: "adjective", definition: "very careful about details", translation: "一絲不苟的；細心的", example: "Her meticulous research impressed the panel.", stage: "expert" },
  { word: "nuanced", pronunciation: "/ˈnjuːɑːnst/", partOfSpeech: "adjective", definition: "showing subtle differences or meanings", translation: "細膩的；有微妙差異的", example: "The article offers a nuanced analysis.", stage: "expert" },
  { word: "pragmatic", pronunciation: "/præɡˈmætɪk/", partOfSpeech: "adjective", definition: "dealing with problems in a practical way", translation: "務實的；實用的", example: "They reached a pragmatic compromise.", stage: "expert" },
  { word: "ubiquitous", pronunciation: "/juːˈbɪkwɪtəs/", partOfSpeech: "adjective", definition: "present or found everywhere", translation: "無所不在的", example: "Digital devices are ubiquitous in modern life.", stage: "expert" },
];


const CEFR_BY_STAGE: Record<StageId, CEFRLevel> = { beginner: "A1", intermediate: "B1", advanced: "B2", expert: "C1" };
const CURATED_NORMALIZED: Question[] = CURATED_QUESTIONS.map((question) => ({
  ...question,
  cefr: CEFR_BY_STAGE[question.stage],
  topic: "everyday",
}));

const CURATED_WORDS = new Set(CURATED_NORMALIZED.map((question) => question.word));

/**
 * The curated lessons provide polished examples for the first release words;
 * generated entries expand the offline bank to the requested 15,000-word tiers.
 */
export const QUESTIONS: Question[] = [
  ...CURATED_NORMALIZED,
  ...GENERATED_VOCABULARY.filter((question) => !CURATED_WORDS.has(question.word)),
];

const QUESTIONS_BY_STAGE: Record<StageId, Question[]> = {
  beginner: [],
  intermediate: [],
  advanced: [],
  expert: [],
};
const QUESTION_SEARCH_TEXT = new Map<string, string>();

for (const question of QUESTIONS) {
  QUESTIONS_BY_STAGE[question.stage].push(question);
  QUESTION_SEARCH_TEXT.set(
    question.word,
    `${question.word} ${question.definition} ${question.translation} ${question.example}`.toLowerCase(),
  );
}

export function getQuestionsForStage(stage: StageId): Question[] {
  return QUESTIONS_BY_STAGE[stage];
}

export function normalizeVocabularyQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function matchesVocabularyQuery(question: Question, query: string, alreadyNormalized = false): boolean {
  const normalized = alreadyNormalized ? query : normalizeVocabularyQuery(query);
  return !normalized || QUESTION_SEARCH_TEXT.get(question.word)?.includes(normalized) === true;
}

export function getDailyWordPlan(stage: StageId, date = new Date(), learnedWords: string[] = []): { newWords: Question[]; reviewWords: Question[] } {
  const pool = getQuestionsForStage(stage);
  if (pool.length === 0) return { newWords: [], reviewWords: [] };
  const config = getDailyPlanConfig(learnedWords.length);
  const offset = localDayNumber(date) % pool.length;
  const ordered = pool.slice(offset).concat(pool.slice(0, offset));
  const learned = new Set(learnedWords);
  const newPool = ordered.filter((question) => !learned.has(question.word));
  const reviewPool = ordered.filter((question) => learned.has(question.word));
  return {
    newWords: newPool.slice(0, config.newWords),
    reviewWords: reviewPool.slice(0, config.reviewWords),
  };
}

export function scoreAnswers(answers: Array<string | null>): number {
  return answers.reduce((score, answer, index) => score + (answer === QUESTIONS[index]?.word ? 1 : 0), 0);
}
