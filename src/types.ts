export type ClassLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type SubjectId =
  | "math"
  | "science"
  | "social_science"
  | "english"
  | "hindi"
  | "evs"
  | "computer"
  | "sanskrit"
  | "gk";

export type QuestionType =
  | "mcq"
  | "assertion_reason"
  | "case_based"
  | "true_false"
  | "fill_blank";

export type DifficultyLevel = "easy" | "medium" | "hard";

export interface QuestionOption {
  id: string; // "A", "B", "C", "D"
  text: string;
}

export interface Question {
  id: string;
  classLevel: ClassLevel;
  subjectId: SubjectId;
  chapter: string;
  questionText: string;
  passage?: string;
  options: QuestionOption[];
  correctOptionId: string;
  explanation: string;
  difficulty: DifficultyLevel;
  type: QuestionType;
  marks: number;
  ncertReference?: string;
  hint?: string;
}

export interface MockTest {
  id: string;
  title: string;
  description: string;
  classLevel: ClassLevel;
  subjectId: SubjectId;
  chapter?: string; // If chapter-wise test
  questions: Question[];
  durationMinutes: number;
  totalMarks: number;
  isBoardPattern?: boolean;
  isDailyChallenge?: boolean;
  isAIGenerated?: boolean;
  tags: string[];
}

export interface TestAttempt {
  attemptId: string;
  testId: string;
  testTitle: string;
  classLevel: ClassLevel;
  subjectId: SubjectId;
  startedAt: number;
  completedAt: number;
  timeSpentSeconds: number;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  score: number;
  maxScore: number;
  percentage: number;
  userAnswers: Record<string, string>; // questionId -> selectedOptionId
  questionTimes: Record<string, number>; // questionId -> seconds spent
  markedForReview: string[];
  weakChapters: string[];
  strongChapters: string[];
  questions: Question[];
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  hindiName?: string;
  description: string;
  iconName: string;
  color: string;
  bgColor: string;
  borderColor: string;
  badgeColor: string;
  chapters: string[];
  applicableClasses: ClassLevel[];
}

export interface ClassMeta {
  level: ClassLevel;
  title: string;
  stage: "Primary" | "Middle" | "Secondary";
  description: string;
  availableSubjects: SubjectId[];
  color: string;
}

export interface StudentProfile {
  name: string;
  currentClass: ClassLevel;
  streakDays: number;
  lastActiveDate: string;
  xp: number;
  coins: number;
  bookmarkedQuestionIds: string[];
  completedAttemptIds: string[];
  notes: Record<string, string>; // questionId -> note
}

export interface FlashcardItem {
  id: string;
  classLevel: ClassLevel;
  subjectId: SubjectId;
  chapter: string;
  title: string;
  front: string;
  back: string;
  formulaOrKeyRule?: string;
  examTip?: string;
}
