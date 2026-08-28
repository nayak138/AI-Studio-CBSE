/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  BookOpen,
  Flame,
  Trophy,
  Target,
  ArrowRight,
  BrainCircuit,
  Zap,
  Bookmark,
  History,
} from "lucide-react";
import {
  ClassLevel,
  SubjectId,
  MockTest,
  TestAttempt,
  Question,
  StudentProfile,
} from "./types";
import { PREBUILT_MOCK_TESTS } from "./data/mockTestsData";
import { CBSE_CLASSES, CBSE_SUBJECTS } from "./data/cbseCurriculum";
import { Header } from "./components/Header";
import { ClassSelector } from "./components/ClassSelector";
import { SubjectGrid } from "./components/SubjectGrid";
import { TestList } from "./components/TestList";
import { ExamEngine } from "./components/ExamEngine";
import { TestResultModal } from "./components/TestResultModal";
import { AiGuruModal } from "./components/AiGuruModal";
import { AiTestGeneratorModal } from "./components/AiTestGeneratorModal";
import { RevisionFlashcardsModal } from "./components/RevisionFlashcardsModal";
import { ScratchpadModal } from "./components/ScratchpadModal";
import { BookmarksDrawer } from "./components/BookmarksDrawer";
import { HistoryStatsDrawer } from "./components/HistoryStatsDrawer";

const LOCAL_STORAGE_KEY_ATTEMPTS = "cbse_mockmaster_attempts_v1";
const LOCAL_STORAGE_KEY_PROFILE = "cbse_mockmaster_profile_v1";

export default function App() {
  // Navigation & View state
  const [activeView, setActiveView] = useState<"dashboard" | "exam" | "result">("dashboard");
  const [currentClass, setCurrentClass] = useState<ClassLevel>(10);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | "all">("all");

  // Active testing state
  const [activeTest, setActiveTest] = useState<MockTest | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<TestAttempt | null>(null);
  const [customAiTests, setCustomAiTests] = useState<MockTest[]>([]);

  // Modals & Drawers state
  const [isAiGeneratorOpen, setIsAiGeneratorOpen] = useState(false);
  const [isAiGuruOpen, setIsAiGuruOpen] = useState(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false);
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);

  // Active question for AI Guru doubt resolution
  const [aiGuruContext, setAiGuruContext] = useState<{
    question: Question;
    selectedOptId?: string;
  } | null>(null);

  // Student Profile & Test Attempts loaded from localStorage
  const [attempts, setAttempts] = useState<TestAttempt[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_ATTEMPTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PROFILE);
      return saved
        ? JSON.parse(saved)
        : {
            name: "CBSE Scholar",
            selectedClass: 10,
            streakDays: 4,
            xp: 320,
            bookmarkedQuestionIds: [],
            completedTestIds: [],
          };
    } catch {
      return {
        name: "CBSE Scholar",
        selectedClass: 10,
        streakDays: 4,
        xp: 320,
        bookmarkedQuestionIds: [],
        completedTestIds: [],
      };
    }
  });

  // Sync profile & attempts to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_ATTEMPTS, JSON.stringify(attempts));
    } catch (e) {
      console.error(e);
    }
  }, [attempts]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.error(e);
    }
  }, [profile]);

  // Combine static mock tests + custom AI generated tests
  const allAvailableTests = [...PREBUILT_MOCK_TESTS, ...customAiTests].filter(
    (t) => t.classLevel === currentClass
  );

  // Calculate test counts per subject for badges
  const availableTestCounts: Record<string, number> = {};
  allAvailableTests.forEach((t) => {
    availableTestCounts[t.subjectId] = (availableTestCounts[t.subjectId] || 0) + 1;
  });

  // Start Test Handler
  const handleStartTest = (test: MockTest) => {
    setActiveTest(test);
    setActiveView("exam");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Finish Test Handler
  const handleFinishTest = (attempt: TestAttempt) => {
    setAttempts((prev) => [attempt, ...prev]);
    setActiveAttempt(attempt);

    // Award XP and update profile
    const earnedXp = attempt.score * 10 + 20;
    setProfile((prev) => ({
      ...prev,
      xp: prev.xp + earnedXp,
      completedTestIds: prev.completedTestIds.includes(attempt.testId)
        ? prev.completedTestIds
        : [...prev.completedTestIds, attempt.testId],
    }));

    setActiveView("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Exit Test
  const handleExitTest = () => {
    setActiveTest(null);
    setActiveView("dashboard");
  };

  // Bookmark toggling
  const isQuestionBookmarked = (qId: string) => {
    return profile.bookmarkedQuestionIds.includes(qId);
  };

  const handleToggleBookmark = (qId: string) => {
    setProfile((prev) => {
      const exists = prev.bookmarkedQuestionIds.includes(qId);
      return {
        ...prev,
        bookmarkedQuestionIds: exists
          ? prev.bookmarkedQuestionIds.filter((id) => id !== qId)
          : [...prev.bookmarkedQuestionIds, qId],
      };
    });
  };

  // Launch AI Guru for a specific question
  const handleOpenAiGuruForQuestion = (q: Question, selectedOptId?: string) => {
    setAiGuruContext({ question: q, selectedOptId });
    setIsAiGuruOpen(true);
  };

  // Handle AI Test Generated
  const handleTestGenerated = (test: MockTest) => {
    setCustomAiTests((prev) => [test, ...prev]);
    setIsAiGeneratorOpen(false);
    handleStartTest(test);
  };

  // Start Daily Challenge Sprint
  const handleStartDailyChallenge = (subId: SubjectId) => {
    const subject = CBSE_SUBJECTS[subId];
    const candidateTests = allAvailableTests.filter((t) => t.subjectId === subId);
    
    if (candidateTests.length > 0) {
      const baseTest = candidateTests[0];
      const sprintTest: MockTest = {
        id: `sprint-${Date.now()}`,
        title: `Class ${currentClass} ${subject?.name || subId} Daily Sprint`,
        description: "5 rapid-fire questions for your daily concept workout!",
        classLevel: currentClass,
        subjectId: subId,
        questions: baseTest.questions.slice(0, 5),
        durationMinutes: 7,
        totalMarks: 5,
        isBoardPattern: false,
        tags: ["Daily Sprint", "Streak", "Quick Practice"],
      };
      handleStartTest(sprintTest);
    } else {
      setIsAiGeneratorOpen(true);
    }
  };

  // Gather all bookmarked questions across static tests
  const allQuestionsMap: Record<string, Question> = {};
  [...PREBUILT_MOCK_TESTS, ...customAiTests].forEach((t) => {
    t.questions.forEach((q) => {
      allQuestionsMap[q.id] = q;
    });
  });
  const bookmarkedQuestionsList = profile.bookmarkedQuestionIds
    .map((id) => allQuestionsMap[id])
    .filter(Boolean) as Question[];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Active View: Exam Room */}
      {activeView === "exam" && activeTest && (
        <ExamEngine
          test={activeTest}
          onFinishTest={handleFinishTest}
          onExitTest={handleExitTest}
          isBookmarked={isQuestionBookmarked}
          onToggleBookmark={handleToggleBookmark}
          onOpenScratchpad={() => setIsScratchpadOpen(true)}
        />
      )}

      {/* Active View: Test Result Scorecard */}
      {activeView === "result" && activeAttempt && (
        <TestResultModal
          attempt={activeAttempt}
          onRetake={() => {
            const originalTest =
              allAvailableTests.find((t) => t.id === activeAttempt.testId) || {
                id: activeAttempt.testId,
                title: activeAttempt.testTitle,
                description: "Retake mock exam",
                classLevel: activeAttempt.classLevel,
                subjectId: activeAttempt.subjectId,
                questions: activeAttempt.questions,
                durationMinutes: Math.round(activeAttempt.timeSpentSeconds / 60) || 15,
                totalMarks: activeAttempt.maxScore,
              };
            handleStartTest(originalTest);
          }}
          onGoHome={() => setActiveView("dashboard")}
          onOpenAiGuruForQuestion={handleOpenAiGuruForQuestion}
          isBookmarked={isQuestionBookmarked}
          onToggleBookmark={handleToggleBookmark}
        />
      )}

      {/* Active View: Main Dashboard & Mock Test Explorer */}
      {activeView === "dashboard" && (
        <div>
          {/* Header */}
          <Header
            currentClass={currentClass}
            onSelectClass={(c) => {
              setCurrentClass(c);
              setSelectedSubject("all");
            }}
            profile={profile}
            onOpenAiGenerator={() => setIsAiGeneratorOpen(true)}
            onOpenBookmarks={() => setIsBookmarksOpen(true)}
            onOpenHistory={() => setIsHistoryOpen(true)}
            onOpenFlashcards={() => setIsFlashcardsOpen(true)}
          />

          {/* Main Dashboard Body */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6">
            
            {/* Bento Grid Hero Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-3.5 sm:gap-4">
              
              {/* Primary Bento Hero Card (Span 6 on lg) */}
              <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs flex flex-col justify-between relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                      CBSE Class {currentClass} NCERT Portal
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      2026-27 Aligned
                    </span>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug mb-2">
                    Master Every Subject with Timed Mock Tests & AI Doubt Solver
                  </h1>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                    Official CBSE question formats, chapter-wise MCQs, case-based questions, and step-by-step NCERT explanations.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                    <span>{allAvailableTests.length} Mock Tests</span>
                    <span className="text-slate-300">•</span>
                    <span>Class 1 to 10 Coverage</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsAiGeneratorOpen(true)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Custom AI Exam</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Bento Card: Daily Sprint & Streak (Span 3 on lg) */}
              <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                      <Flame className="w-5 h-5 fill-amber-500 text-amber-500" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                      Daily Streak
                    </span>
                  </div>

                  <h3 className="font-extrabold text-base text-slate-900 mb-1">
                    {profile.streakDays} Day Practice Streak
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">
                    Earn +50 XP bonus by solving a 5-minute rapid sprint today!
                  </p>
                </div>

                <button
                  onClick={() => {
                    const firstSub = (CBSE_CLASSES.find((c) => c.level === currentClass)?.availableSubjects[0]) || "math";
                    handleStartDailyChallenge(firstSub);
                  }}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>Launch Daily Sprint</span>
                </button>
              </div>

              {/* Bento Card: NCERT Formulas & Cheatsheets (Span 3 on lg) */}
              <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Quick Revision
                    </span>
                  </div>

                  <h3 className="font-extrabold text-base text-slate-900 mb-1">
                    Formulae & Cheat Sheet
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">
                    Interactive flashcards for Class {currentClass} definitions, laws & math formulas.
                  </p>
                </div>

                <button
                  onClick={() => setIsFlashcardsOpen(true)}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer border border-slate-200"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Open Flashcards</span>
                </button>
              </div>

            </div>
            
            {/* Class Selector Bar */}
            <ClassSelector
              currentClass={currentClass}
              onSelectClass={(c) => {
                setCurrentClass(c);
                setSelectedSubject("all");
              }}
            />

            {/* Subject Cards Grid */}
            <SubjectGrid
              currentClass={currentClass}
              selectedSubject={selectedSubject}
              onSelectSubject={setSelectedSubject}
              availableTestCounts={availableTestCounts}
            />

            {/* Test Series & Papers List */}
            <TestList
              currentClass={currentClass}
              selectedSubject={selectedSubject}
              tests={allAvailableTests}
              onStartTest={handleStartTest}
              onOpenAiGenerator={() => setIsAiGeneratorOpen(true)}
              onStartDailyChallenge={handleStartDailyChallenge}
              recentAttempts={attempts}
            />
          </main>

          {/* Footer */}
          <footer className="mt-16 bg-white border-t border-slate-200 py-8 px-4 text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-800">CBSE Mock Test Master</span>
                <span>• Complete Class 1 to 10 NCERT Curriculum</span>
              </div>
              <div className="flex items-center gap-4 text-slate-600">
                <span>Aligned with NEP 2020 & NCERT 2026-27 Pattern</span>
                <span>•</span>
                <span>Mathematics • Science • Social Science • English • Hindi • EVS</span>
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* AI Guru Doubt Resolution Modal */}
      {isAiGuruOpen && (
        <AiGuruModal
          question={aiGuruContext?.question || null}
          selectedOptionId={aiGuruContext?.selectedOptId}
          onClose={() => {
            setIsAiGuruOpen(false);
            setAiGuruContext(null);
          }}
        />
      )}

      {/* AI Mock Test Generator Modal */}
      {isAiGeneratorOpen && (
        <AiTestGeneratorModal
          initialClass={currentClass}
          initialSubject={selectedSubject}
          onClose={() => setIsAiGeneratorOpen(false)}
          onTestGenerated={handleTestGenerated}
        />
      )}

      {/* Revision Flashcards & Formulas Modal */}
      {isFlashcardsOpen && (
        <RevisionFlashcardsModal
          currentClass={currentClass}
          onClose={() => setIsFlashcardsOpen(false)}
        />
      )}

      {/* Digital Scratchpad Rough Canvas */}
      {isScratchpadOpen && (
        <ScratchpadModal onClose={() => setIsScratchpadOpen(false)} />
      )}

      {/* Bookmarks Saved Questions Drawer */}
      {isBookmarksOpen && (
        <BookmarksDrawer
          bookmarkedQuestions={bookmarkedQuestionsList}
          onClose={() => setIsBookmarksOpen(false)}
          onRemoveBookmark={handleToggleBookmark}
          onOpenAiGuruForQuestion={(q) => {
            setIsBookmarksOpen(false);
            handleOpenAiGuruForQuestion(q);
          }}
        />
      )}

      {/* Performance Analytics & History Drawer */}
      {isHistoryOpen && (
        <HistoryStatsDrawer
          attempts={attempts}
          profile={profile}
          onClose={() => setIsHistoryOpen(false)}
          onSelectAttemptForReview={(att) => {
            setActiveAttempt(att);
            setActiveView("result");
          }}
        />
      )}

    </div>
  );
}
