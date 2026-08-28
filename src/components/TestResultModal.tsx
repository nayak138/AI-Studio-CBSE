import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Target,
  Sparkles,
  RotateCcw,
  Home,
  Bookmark,
  MessageSquareQuote,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  TrendingUp,
  BookOpen,
} from "lucide-react";
import { TestAttempt, Question } from "../types";
import { CBSE_SUBJECTS } from "../data/cbseCurriculum";

interface TestResultModalProps {
  attempt: TestAttempt;
  onRetake: () => void;
  onGoHome: () => void;
  onOpenAiGuruForQuestion: (q: Question, selectedOptId?: string) => void;
  isBookmarked: (questionId: string) => boolean;
  onToggleBookmark: (questionId: string) => void;
}

export const TestResultModal: React.FC<TestResultModalProps> = ({
  attempt,
  onRetake,
  onGoHome,
  onOpenAiGuruForQuestion,
  isBookmarked,
  onToggleBookmark,
}) => {
  const [filter, setFilter] = useState<"all" | "incorrect" | "correct" | "unanswered">("all");
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [aiDiagnostic, setAiDiagnostic] = useState<string | null>(null);
  const [loadingDiagnostic, setLoadingDiagnostic] = useState(false);

  // Trigger celebratory confetti on high scores
  useEffect(() => {
    if (attempt.percentage >= 60) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [attempt.percentage]);

  const subject = CBSE_SUBJECTS[attempt.subjectId];

  // Fetch AI diagnostic review
  const handleFetchDiagnostic = async () => {
    if (aiDiagnostic || loadingDiagnostic) return;
    setLoadingDiagnostic(true);
    try {
      const response = await fetch("/api/diagnose-performance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel: attempt.classLevel,
          subject: subject?.name || "Subject",
          score: attempt.score,
          maxScore: attempt.maxScore,
          percentage: attempt.percentage,
          weakChapters: attempt.weakChapters,
          strongChapters: attempt.strongChapters,
          totalTimeSeconds: attempt.timeSpentSeconds,
        }),
      });

      const data = await response.json();
      if (data.success && data.feedback) {
        setAiDiagnostic(data.feedback);
      } else {
        setAiDiagnostic(
          `**Great Effort!** You scored ${attempt.percentage}% in ${subject?.name || "this test"}. Focus on revising ${attempt.weakChapters.slice(0, 2).join(" & ") || "key textbook concepts"} by solving NCERT exemplar problems and reviewing core formulas daily!`
        );
      }
    } catch {
      setAiDiagnostic(
        `**Great Effort!** You achieved a score of ${attempt.score}/${attempt.maxScore}. Strengthen your fundamentals in ${attempt.weakChapters.join(", ") || "core topics"} through active recall and NCERT back-exercise practice.`
      );
    } finally {
      setLoadingDiagnostic(false);
    }
  };

  const toggleExpand = (qId: string) => {
    setExpandedSolutions((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  // Filter questions for review
  const filteredQuestions = attempt.questions.filter((q) => {
    const userAns = attempt.userAnswers[q.id];
    if (filter === "correct") return userAns === q.correctOptionId;
    if (filter === "incorrect") return Boolean(userAns && userAns !== q.correctOptionId);
    if (filter === "unanswered") return !userAns;
    return true;
  });

  const accuracy =
    attempt.answeredCount > 0
      ? Math.round((attempt.correctCount / attempt.answeredCount) * 100)
      : 0;

  const avgTimePerQuestion = Math.round(
    attempt.timeSpentSeconds / (attempt.totalQuestions || 1)
  );

  const getGradeBadge = (pct: number) => {
    if (pct >= 90) return { label: "CBSE Outstanding (A1)", color: "bg-emerald-500 text-white" };
    if (pct >= 75) return { label: "Excellent (A2)", color: "bg-indigo-600 text-white" };
    if (pct >= 60) return { label: "Good Effort (B1)", color: "bg-blue-600 text-white" };
    if (pct >= 40) return { label: "Passed (C1)", color: "bg-amber-500 text-white" };
    return { label: "Needs NCERT Revision", color: "bg-rose-500 text-white" };
  };

  const gradeInfo = getGradeBadge(attempt.percentage);

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-5">

        {/* Top Scorecard Bento Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-2xs">
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5 pb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Class {attempt.classLevel} • {subject?.name}
                </span>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${gradeInfo.color}`}>
                  {gradeInfo.label}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {attempt.testTitle}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Completed on {new Date(attempt.completedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>

            {/* Circular Percentage Badge */}
            <div className="relative flex flex-col items-center justify-center w-24 h-24 rounded-2xl bg-indigo-600 text-white shadow-xs shrink-0">
              <span className="text-2xl sm:text-3xl font-black">{attempt.percentage}%</span>
              <span className="text-[10px] font-bold text-indigo-100 uppercase tracking-wider">
                {attempt.score}/{attempt.maxScore} M
              </span>
            </div>
          </div>

          {/* Key Metrics Bento Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 py-4">
            <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-center">
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-emerald-800 mb-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Correct
              </div>
              <div className="text-xl font-black text-emerald-700">{attempt.correctCount}</div>
              <div className="text-[10px] text-emerald-700 font-semibold">Questions</div>
            </div>

            <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200/80 text-center">
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-rose-800 mb-0.5">
                <XCircle className="w-3.5 h-3.5" />
                Incorrect
              </div>
              <div className="text-xl font-black text-rose-700">{attempt.incorrectCount}</div>
              <div className="text-[10px] text-rose-700 font-semibold">Questions</div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700 mb-0.5">
                <Target className="w-3.5 h-3.5" />
                Accuracy
              </div>
              <div className="text-xl font-black text-indigo-600">{accuracy}%</div>
              <div className="text-[10px] text-slate-500 font-semibold">Hit Rate</div>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-center">
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-amber-800 mb-0.5">
                <Clock className="w-3.5 h-3.5" />
                Avg Pace
              </div>
              <div className="text-xl font-black text-amber-800">{avgTimePerQuestion}s</div>
              <div className="text-[10px] text-amber-800 font-semibold">Per Question</div>
            </div>
          </div>

          {/* Action Buttons: Retake, Home & AI Diagnosis */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <button
                onClick={onRetake}
                id="btn-retake-test"
                className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-2xs transition active:scale-95 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Test</span>
              </button>

              <button
                onClick={onGoHome}
                id="btn-return-home"
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer border border-slate-200"
              >
                <Home className="w-4 h-4" />
                <span>Home Dashboard</span>
              </button>
            </div>

            <button
              onClick={handleFetchDiagnostic}
              disabled={loadingDiagnostic}
              id="btn-ai-diagnostic"
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-2xs transition active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{loadingDiagnostic ? "Analyzing..." : "Get AI Study Plan"}</span>
            </button>
          </div>
        </div>

        {/* AI Performance Diagnostic Plan Box */}
        {aiDiagnostic && (
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-5 sm:p-6 border border-purple-200 shadow-xs animate-fadeIn">
            <div className="flex items-center gap-2.5 mb-3 text-purple-950 font-extrabold text-base">
              <BrainCircuit className="w-5 h-5 text-purple-700" />
              <h3>CBSE AI Guru • Personalized Diagnostic & Study Plan</h3>
            </div>
            <div className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line bg-white/80 p-4 rounded-xl border border-purple-100 shadow-2xs">
              {aiDiagnostic}
            </div>
          </div>
        )}

        {/* Chapter Strength & Weakness Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              Strong Areas
            </h3>
            {attempt.strongChapters.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {attempt.strongChapters.map((ch, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200"
                  >
                    ✓ {ch}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Keep practicing to identify strong chapters!
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-600" />
              Recommended for NCERT Revision
            </h3>
            {attempt.weakChapters.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {attempt.weakChapters.map((ch, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200"
                  >
                    • {ch}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-emerald-600 font-semibold">
                Superb! No weak chapters identified in this test.
              </p>
            )}
          </div>
        </div>

        {/* Question-by-Question Detailed Solutions Review */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Detailed Solutions & Answer Key
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review step-by-step NCERT explanations or ask AI Guru for doubts.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto">
              {(["all", "incorrect", "correct", "unanswered"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition capitalize cursor-pointer ${
                    filter === f
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Questions Solution List */}
          <div className="space-y-4">
            {filteredQuestions.map((q, idx) => {
              const userAns = attempt.userAnswers[q.id];
              const isCorrect = userAns === q.correctOptionId;
              const isUnanswered = !userAns;
              const isExpanded = expandedSolutions[q.id] !== false; // expanded by default

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border transition-all p-5 ${
                    isCorrect
                      ? "bg-emerald-50/40 border-emerald-200"
                      : isUnanswered
                      ? "bg-slate-50 border-slate-200"
                      : "bg-rose-50/40 border-rose-200"
                  }`}
                >
                  {/* Question Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-7 h-7 rounded-lg text-white font-extrabold text-xs flex items-center justify-center ${
                          isCorrect
                            ? "bg-emerald-600"
                            : isUnanswered
                            ? "bg-slate-500"
                            : "bg-rose-600"
                        }`}
                      >
                        {attempt.questions.findIndex((orig) => orig.id === q.id) + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-600">
                        {q.chapter}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                          isCorrect
                            ? "bg-emerald-100 text-emerald-800"
                            : isUnanswered
                            ? "bg-slate-200 text-slate-700"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {isCorrect ? "Correct (+1)" : isUnanswered ? "Unattempted (0)" : "Incorrect (0)"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onToggleBookmark(q.id)}
                        className="p-1 text-slate-400 hover:text-indigo-600 transition"
                        title="Bookmark question"
                      >
                        <Bookmark
                          className={`w-4 h-4 ${
                            isBookmarked(q.id) ? "fill-indigo-600 text-indigo-600" : ""
                          }`}
                        />
                      </button>

                      <button
                        onClick={() => toggleExpand(q.id)}
                        className="p-1 text-slate-400 hover:text-slate-700 transition"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Question Text */}
                  <p className="text-sm font-bold text-slate-900 mb-3 whitespace-pre-line">
                    {q.questionText}
                  </p>

                  {/* Options Comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                    {q.options.map((opt) => {
                      const isCorrectOpt = opt.id === q.correctOptionId;
                      const isUserChoice = userAns === opt.id;

                      let optStyles = "bg-white border-slate-200 text-slate-700";
                      if (isCorrectOpt) {
                        optStyles = "bg-emerald-100/90 border-emerald-400 text-emerald-950 font-bold ring-1 ring-emerald-400";
                      } else if (isUserChoice && !isCorrectOpt) {
                        optStyles = "bg-rose-100/90 border-rose-400 text-rose-950 font-bold line-through";
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${optStyles}`}
                        >
                          <span className="w-5 h-5 rounded font-bold text-[11px] flex items-center justify-center shrink-0 bg-white/80 border border-slate-200">
                            {opt.id}
                          </span>
                          <span className="flex-1">{opt.text}</span>
                          {isCorrectOpt && (
                            <span className="text-[10px] text-emerald-800 font-extrabold uppercase">
                              Correct ✓
                            </span>
                          )}
                          {isUserChoice && !isCorrectOpt && (
                            <span className="text-[10px] text-rose-800 font-extrabold uppercase">
                              Your Ans ✗
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Detailed Explanation Drawer */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-slate-200/80 bg-white/70 p-3.5 rounded-xl text-xs space-y-2">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span className="flex items-center gap-1 text-indigo-700">
                          <BookOpen className="w-3.5 h-3.5" />
                          NCERT Step-by-Step Solution:
                        </span>
                        {q.ncertReference && (
                          <span className="text-[10px] font-medium text-slate-500">
                            {q.ncertReference}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                        {q.explanation}
                      </p>

                      {/* Ask AI Guru Trigger Button */}
                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={() => onOpenAiGuruForQuestion(q, userAns)}
                          id={`btn-ask-ai-guru-${q.id}`}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-xs rounded-lg shadow-xs transition active:scale-95 cursor-pointer"
                        >
                          <MessageSquareQuote className="w-3.5 h-3.5 text-amber-300" />
                          <span>Ask AI Guru for Detailed Doubt Resolution</span>
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>

        </div>

      </div>
    </div>
  );
};
