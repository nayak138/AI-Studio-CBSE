import React, { useState, useEffect, useRef } from "react";
import {
  Clock,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Send,
  HelpCircle,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  PenTool,
  CheckCircle2,
  X,
  Sparkles,
  Volume2,
} from "lucide-react";
import { MockTest, Question, TestAttempt } from "../types";
import { CBSE_SUBJECTS } from "../data/cbseCurriculum";

interface ExamEngineProps {
  test: MockTest;
  onFinishTest: (attempt: TestAttempt) => void;
  onExitTest: () => void;
  isBookmarked: (questionId: string) => boolean;
  onToggleBookmark: (questionId: string) => void;
  onOpenScratchpad: () => void;
}

type QuestionStatus = "answered" | "not_answered" | "marked_review" | "answered_marked_review" | "not_visited";

export const ExamEngine: React.FC<ExamEngineProps> = ({
  test,
  onFinishTest,
  onExitTest,
  isBookmarked,
  onToggleBookmark,
  onOpenScratchpad,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<string[]>([]);
  const [visitedQuestions, setVisitedQuestions] = useState<string[]>([test.questions[0]?.id || ""]);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(test.durationMinutes * 60);
  const [startTime] = useState<number>(Date.now());
  const [questionTimes, setQuestionTimes] = useState<Record<string, number>>({});
  const [fontSizeLevel, setFontSizeLevel] = useState<number>(1); // 0: sm, 1: base, 2: lg, 3: xl
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [isPaletteOpenMobile, setIsPaletteOpenMobile] = useState(false);

  const questionTimerRef = useRef<number>(Date.now());

  // Record time spent on previous question when changing currentIndex
  const updateQuestionTime = (idx: number) => {
    const qId = test.questions[idx]?.id;
    if (!qId) return;
    const now = Date.now();
    const elapsedSeconds = Math.max(1, Math.round((now - questionTimerRef.current) / 1000));
    setQuestionTimes((prev) => ({
      ...prev,
      [qId]: (prev[qId] || 0) + elapsedSeconds,
    }));
    questionTimerRef.current = now;
  };

  const handleSelectQuestion = (idx: number) => {
    updateQuestionTime(currentIndex);
    setCurrentIndex(idx);
    setShowHint(false);
    const nextQId = test.questions[idx]?.id;
    if (nextQId && !visitedQuestions.includes(nextQId)) {
      setVisitedQuestions((prev) => [...prev, nextQId]);
    }
  };

  // Timer countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleAutoSubmit = () => {
    updateQuestionTime(currentIndex);
    finalizeSubmission();
  };

  const currentQ: Question | undefined = test.questions[currentIndex];

  const handleSelectOption = (optionId: string) => {
    if (!currentQ) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionId,
    }));
  };

  const handleClearResponse = () => {
    if (!currentQ) return;
    setUserAnswers((prev) => {
      const updated = { ...prev };
      delete updated[currentQ.id];
      return updated;
    });
  };

  const handleToggleMarkForReview = () => {
    if (!currentQ) return;
    setMarkedForReview((prev) =>
      prev.includes(currentQ.id)
        ? prev.filter((id) => id !== currentQ.id)
        : [...prev, currentQ.id]
    );
  };

  const handleSaveAndNext = () => {
    if (currentIndex < test.questions.length - 1) {
      handleSelectQuestion(currentIndex + 1);
    } else {
      setShowSubmitModal(true);
    }
  };

  const handleMarkAndNext = () => {
    handleToggleMarkForReview();
    if (currentIndex < test.questions.length - 1) {
      handleSelectQuestion(currentIndex + 1);
    }
  };

  // Calculate question status
  const getQuestionStatus = (q: Question): QuestionStatus => {
    const isAnswered = Boolean(userAnswers[q.id]);
    const isMarked = markedForReview.includes(q.id);
    const isVisited = visitedQuestions.includes(q.id);

    if (isAnswered && isMarked) return "answered_marked_review";
    if (isMarked) return "marked_review";
    if (isAnswered) return "answered";
    if (isVisited) return "not_answered";
    return "not_visited";
  };

  const finalizeSubmission = () => {
    const completedAt = Date.now();
    const totalTimeSpent = Math.max(1, Math.round((completedAt - startTime) / 1000));

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let earnedScore = 0;

    const weakChaptersMap: Record<string, number> = {};
    const strongChaptersMap: Record<string, number> = {};

    test.questions.forEach((q) => {
      const userAnswer = userAnswers[q.id];
      if (!userAnswer) {
        unansweredCount++;
        weakChaptersMap[q.chapter] = (weakChaptersMap[q.chapter] || 0) + 1;
      } else if (userAnswer === q.correctOptionId) {
        correctCount++;
        earnedScore += q.marks;
        strongChaptersMap[q.chapter] = (strongChaptersMap[q.chapter] || 0) + 1;
      } else {
        incorrectCount++;
        weakChaptersMap[q.chapter] = (weakChaptersMap[q.chapter] || 0) + 1;
      }
    });

    const percentage = Math.round((earnedScore / (test.totalMarks || 1)) * 100);

    const attempt: TestAttempt = {
      attemptId: `att-${Date.now()}`,
      testId: test.id,
      testTitle: test.title,
      classLevel: test.classLevel,
      subjectId: test.subjectId,
      startedAt: startTime,
      completedAt: completedAt,
      timeSpentSeconds: totalTimeSpent,
      totalQuestions: test.questions.length,
      answeredCount: Object.keys(userAnswers).length,
      correctCount,
      incorrectCount,
      unansweredCount,
      score: earnedScore,
      maxScore: test.totalMarks,
      percentage,
      userAnswers,
      questionTimes,
      markedForReview,
      weakChapters: Object.keys(weakChaptersMap),
      strongChapters: Object.keys(strongChaptersMap),
      questions: test.questions,
    };

    onFinishTest(attempt);
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const subjectMeta = CBSE_SUBJECTS[test.subjectId];

  // Font size classes
  const fontSizes = [
    { text: "text-sm", leading: "leading-relaxed" },
    { text: "text-base", leading: "leading-relaxed" },
    { text: "text-lg", leading: "leading-loose" },
    { text: "text-xl", leading: "leading-loose" },
  ];
  const currentFont = fontSizes[fontSizeLevel];

  // Count summary
  const answeredCount = Object.keys(userAnswers).length;
  const markedCount = markedForReview.length;
  const notAnsweredCount = test.questions.length - answeredCount;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Header Bar */}
      <header className="bg-slate-900 text-white sticky top-0 z-40 border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          {/* Test Meta Info */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowExitConfirmModal(true)}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition cursor-pointer"
              title="Exit Test"
              id="btn-exit-test-header"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base tracking-tight truncate max-w-[200px] sm:max-w-md">
                  {test.title}
                </span>
                <span className="hidden sm:inline-block text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Class {test.classLevel} • {subjectMeta?.name}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Question {currentIndex + 1} of {test.questions.length}
              </span>
            </div>
          </div>

          {/* Controls: Scratchpad, Font Resizer, Timer & Submit */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Scratchpad Button */}
            <button
              onClick={onOpenScratchpad}
              id="btn-scratchpad"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition cursor-pointer"
              title="Open Digital Scratchpad / Rough Sheet"
            >
              <PenTool className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Rough Pad</span>
            </button>

            {/* Font Adjuster */}
            <div className="hidden sm:flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-xs">
              <button
                onClick={() => setFontSizeLevel((prev) => Math.max(0, prev - 1))}
                className="p-1.5 text-slate-400 hover:text-white"
                title="Decrease Font Size"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1 font-bold text-[10px] text-slate-300">Aa</span>
              <button
                onClick={() => setFontSizeLevel((prev) => Math.min(3, prev + 1))}
                className="p-1.5 text-slate-400 hover:text-white"
                title="Increase Font Size"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Live Countdown Timer */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono font-bold text-xs sm:text-sm border shadow-inner ${
                timeLeftSeconds < 300
                  ? "bg-rose-500/20 text-rose-300 border-rose-500 animate-pulse"
                  : "bg-slate-800 text-emerald-400 border-slate-700"
              }`}
            >
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{formatTime(timeLeftSeconds)}</span>
            </div>

            {/* Mobile Question Palette Toggle */}
            <button
              onClick={() => setIsPaletteOpenMobile(!isPaletteOpenMobile)}
              className="lg:hidden p-2 bg-indigo-600 text-white rounded-lg text-xs font-bold"
            >
              Q-Grid
            </button>

            {/* Submit Button */}
            <button
              onClick={() => setShowSubmitModal(true)}
              id="btn-submit-exam-top"
              className="hidden sm:flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Exam Room Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex-1 flex flex-col lg:flex-row gap-6 w-full">
        
        {/* Left / Center Area: Question Canvas */}
        <div className="flex-1 flex flex-col justify-between bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7">
          
          {currentQ ? (
            <div>
              {/* Question Header Status Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                    {currentIndex + 1}
                  </span>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {currentQ.chapter}
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200">
                        {currentQ.type.toUpperCase().replace("_", " ")}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        +{currentQ.marks} Marks
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bookmark & Hint */}
                <div className="flex items-center gap-2">
                  {currentQ.hint && (
                    <button
                      onClick={() => setShowHint(!showHint)}
                      className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition cursor-pointer"
                      title="View Practice Hint"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>{showHint ? "Hide Hint" : "Hint"}</span>
                    </button>
                  )}

                  <button
                    onClick={() => onToggleBookmark(currentQ.id)}
                    className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                      isBookmarked(currentQ.id)
                        ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                    title="Bookmark this question for revision"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        isBookmarked(currentQ.id)
                          ? "fill-indigo-600 text-indigo-600"
                          : "text-slate-400"
                      }`}
                    />
                    <span>{isBookmarked(currentQ.id) ? "Saved" : "Save"}</span>
                  </button>
                </div>
              </div>

              {/* Hint Box if active */}
              {showHint && currentQ.hint && (
                <div className="mb-4 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 animate-fadeIn">
                  <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Teacher's Hint:</strong> {currentQ.hint}
                  </div>
                </div>
              )}

              {/* Case Study / Reading Passage if present */}
              {currentQ.passage && (
                <div className="mb-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed max-h-48 overflow-y-auto">
                  <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px]">
                      Case / Passage Context
                    </span>
                  </div>
                  <p className="whitespace-pre-line">{currentQ.passage}</p>
                </div>
              )}

              {/* Question Text */}
              <div className={`font-medium text-slate-900 ${currentFont.text} ${currentFont.leading} mb-6 select-text whitespace-pre-line`}>
                {currentQ.questionText}
              </div>

              {/* Options List (A, B, C, D) */}
              <div className="space-y-3 mb-6">
                {currentQ.options.map((opt) => {
                  const isSelected = userAnswers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectOption(opt.id)}
                      id={`option-btn-${opt.id}`}
                      className={`w-full p-4 rounded-xl border text-left transition-all duration-150 flex items-center gap-3.5 cursor-pointer group ${
                        isSelected
                          ? "bg-indigo-50 border-indigo-600 ring-2 ring-indigo-500/20 text-indigo-950 shadow-xs"
                          : "bg-white hover:bg-slate-50/90 border-slate-200 text-slate-800 hover:border-slate-300"
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg font-bold text-sm flex items-center justify-center shrink-0 border transition ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                            : "bg-slate-100 text-slate-700 border-slate-200 group-hover:bg-slate-200"
                        }`}
                      >
                        {opt.id}
                      </span>
                      <span className={`${currentFont.text} font-medium flex-1`}>
                        {opt.text}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500">
              No questions found for this test.
            </div>
          )}

          {/* Exam Bottom Navigation Actions */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 mt-6">
            <div className="flex items-center gap-2">
              <button
                onClick={handleClearResponse}
                disabled={!currentQ || !userAnswers[currentQ.id]}
                id="btn-clear-response"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Clear Response
              </button>

              <button
                onClick={handleMarkAndNext}
                id="btn-mark-for-review"
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  currentQ && markedForReview.includes(currentQ.id)
                    ? "bg-purple-50 text-purple-800 border-purple-300 font-bold"
                    : "bg-white text-purple-700 border-purple-200 hover:bg-purple-50"
                }`}
              >
                {currentQ && markedForReview.includes(currentQ.id)
                  ? "Unmark Review"
                  : "Mark for Review & Next"}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSelectQuestion(Math.max(0, currentIndex - 1))}
                disabled={currentIndex === 0}
                id="btn-prev-question"
                className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                onClick={handleSaveAndNext}
                id="btn-save-next-question"
                className="flex items-center gap-1 px-5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition active:scale-95 cursor-pointer"
              >
                <span>{currentIndex === test.questions.length - 1 ? "Review & Submit" : "Save & Next"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar: CBT Question Palette */}
        <div
          className={`lg:w-80 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between ${
            isPaletteOpenMobile
              ? "fixed inset-x-4 top-20 bottom-4 z-50 overflow-y-auto block"
              : "hidden lg:flex"
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-slate-900">
                Question Palette
              </h3>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                {answeredCount}/{test.questions.length} Answered
              </span>
            </div>

            {/* Status Legend */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-slate-600 mb-5 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-emerald-500 text-white text-[9px] font-bold flex items-center justify-center">
                  ✓
                </span>
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  ✗
                </span>
                <span>Not Answered ({notAnsweredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-purple-500 text-white text-[9px] font-bold flex items-center justify-center">
                  ★
                </span>
                <span>Marked ({markedCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-200 border border-slate-300"></span>
                <span>Not Visited</span>
              </div>
            </div>

            {/* Question Buttons Matrix */}
            <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1">
              {test.questions.map((q, idx) => {
                const status = getQuestionStatus(q);
                const isCurrent = idx === currentIndex;

                let bgClasses = "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200";
                if (status === "answered") {
                  bgClasses = "bg-emerald-600 text-white border-emerald-600 font-bold shadow-2xs";
                } else if (status === "answered_marked_review") {
                  bgClasses = "bg-purple-600 text-white border-purple-600 ring-2 ring-emerald-400 font-bold";
                } else if (status === "marked_review") {
                  bgClasses = "bg-purple-600 text-white border-purple-600 font-bold";
                } else if (status === "not_answered") {
                  bgClasses = "bg-rose-500 text-white border-rose-500 font-bold";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      handleSelectQuestion(idx);
                      setIsPaletteOpenMobile(false);
                    }}
                    id={`palette-btn-${idx + 1}`}
                    className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center border transition-all cursor-pointer ${bgClasses} ${
                      isCurrent ? "ring-3 ring-indigo-500 ring-offset-1 scale-105" : ""
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Palette Footer: Full Submit Action */}
          <div className="pt-4 mt-5 border-t border-slate-100">
            <button
              onClick={() => setShowSubmitModal(true)}
              id="btn-submit-exam-palette"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm rounded-xl shadow-md transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Submit Test</span>
            </button>
          </div>
        </div>

      </div>

      {/* Confirmation Modal for Final Submit */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-scaleIn">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4 mx-auto">
              <Send className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 text-center mb-1">
              Ready to Submit Test?
            </h3>
            <p className="text-xs text-slate-500 text-center mb-5">
              Review your attempt status below before final submission.
            </p>

            <div className="grid grid-cols-3 gap-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-center mb-6">
              <div className="p-2 rounded-lg bg-white border border-slate-100">
                <div className="text-[11px] font-semibold text-emerald-700">Answered</div>
                <div className="text-lg font-extrabold text-emerald-600">{answeredCount}</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-100">
                <div className="text-[11px] font-semibold text-rose-700">Unanswered</div>
                <div className="text-lg font-extrabold text-rose-600">{notAnsweredCount}</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-100">
                <div className="text-[11px] font-semibold text-purple-700">Marked</div>
                <div className="text-lg font-extrabold text-purple-600">{markedCount}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition cursor-pointer"
              >
                Continue Test
              </button>
              <button
                onClick={finalizeSubmission}
                id="btn-confirm-submit-exam"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition active:scale-95 cursor-pointer"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Exit */}
      {showExitConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Exit this Mock Test?
            </h3>
            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Your test is currently in progress. If you leave now, your current answers will be discarded.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setShowExitConfirmModal(false)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Keep Testing
              </button>
              <button
                onClick={onExitTest}
                id="btn-confirm-exit-exam"
                className="flex-1 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
              >
                Exit to Home
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
