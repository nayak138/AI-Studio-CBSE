import React from "react";
import {
  Clock,
  Award,
  BookOpen,
  Sparkles,
  Play,
  Flame,
  CheckCircle,
  HelpCircle,
  Layers,
  ArrowRight,
} from "lucide-react";
import { MockTest, SubjectId, ClassLevel, TestAttempt } from "../types";
import { CBSE_SUBJECTS } from "../data/cbseCurriculum";

interface TestListProps {
  currentClass: ClassLevel;
  selectedSubject: SubjectId | "all";
  tests: MockTest[];
  onStartTest: (test: MockTest) => void;
  onOpenAiGenerator: () => void;
  onStartDailyChallenge: (subId: SubjectId) => void;
  recentAttempts: TestAttempt[];
}

export const TestList: React.FC<TestListProps> = ({
  currentClass,
  selectedSubject,
  tests,
  onStartTest,
  onOpenAiGenerator,
  onStartDailyChallenge,
  recentAttempts,
}) => {
  const filteredTests =
    selectedSubject === "all"
      ? tests
      : tests.filter((t) => t.subjectId === selectedSubject);

  const getAttemptForTest = (testId: string) => {
    return recentAttempts.find((a) => a.testId === testId);
  };

  const activeSubjectMeta =
    selectedSubject !== "all" ? CBSE_SUBJECTS[selectedSubject] : null;

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <span>
              {activeSubjectMeta
                ? `${activeSubjectMeta.name} Tests • Class ${currentClass}`
                : `All Mock Tests • Class ${currentClass}`}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {filteredTests.length} Tests Available
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Full-length CBSE board papers, chapter assessments & AI-generated practice series.
          </p>
        </div>

        {/* Quick Action: Generate AI Test */}
        <button
          onClick={onOpenAiGenerator}
          id="btn-quick-ai-gen"
          className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Create Custom Test with AI</span>
        </button>
      </div>

      {/* Daily Practice Challenge Bento Card */}
      {selectedSubject !== "all" && (
        <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-white/20 backdrop-blur-xs rounded-xl">
              <Flame className="w-6 h-6 text-amber-200 fill-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/25 px-2 py-0.5 rounded-md text-amber-100">
                  Daily Challenge
                </span>
                <span className="text-xs font-semibold text-amber-100">
                  5 Questions • 7 Mins
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold mt-0.5">
                Today's {activeSubjectMeta?.name} Daily Sprint
              </h3>
              <p className="text-xs text-white/90">
                Sharpen your concepts daily, maintain your streak & earn 50 bonus XP!
              </p>
            </div>
          </div>

          <button
            onClick={() => onStartDailyChallenge(selectedSubject)}
            id="btn-start-daily-sprint"
            className="self-start md:self-auto px-4 py-2.5 bg-white text-orange-600 font-extrabold text-xs sm:text-sm rounded-xl shadow-sm hover:bg-orange-50 transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-orange-600" />
            <span>Start Daily Sprint</span>
          </button>
        </div>
      )}

      {/* Bento Grid of Mock Tests Cards */}
      {filteredTests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTests.map((test) => {
            const subject = CBSE_SUBJECTS[test.subjectId];
            const prevAttempt = getAttemptForTest(test.id);

            return (
              <div
                key={test.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs hover:border-slate-300 transition duration-150 p-4 sm:p-5 flex flex-col justify-between"
                id={`test-card-${test.id}`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border ${
                        subject?.bgColor || "bg-slate-100"
                      } ${subject?.color || "text-slate-800"} ${
                        subject?.borderColor || "border-slate-200"
                      }`}
                    >
                      {subject?.name || "Subject"}
                    </span>

                    {test.isBoardPattern ? (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-amber-50 text-amber-900 border border-amber-200 rounded-md flex items-center gap-1">
                        <Award className="w-3 h-3 text-amber-700" />
                        CBSE Pattern
                      </span>
                    ) : test.isAIGenerated ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-50 text-purple-800 border border-purple-200 rounded-md flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-purple-600" />
                        AI Generated
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md border border-slate-200/70">
                        Chapter Test
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-extrabold text-slate-900 text-base mb-1 leading-snug">
                    {test.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3.5">
                    {test.description}
                  </p>

                  {/* Test Info Metrics Bento Tile */}
                  <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-slate-50/80 rounded-xl border border-slate-200/70 text-center mb-3.5">
                    <div>
                      <div className="text-[10px] font-bold text-slate-500 flex items-center justify-center gap-1">
                        <HelpCircle className="w-3 h-3 text-slate-400" />
                        Questions
                      </div>
                      <div className="text-xs font-black text-slate-900 mt-0.5">
                        {test.questions.length} Qs
                      </div>
                    </div>

                    <div className="border-x border-slate-200/80">
                      <div className="text-[10px] font-bold text-slate-500 flex items-center justify-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        Time
                      </div>
                      <div className="text-xs font-black text-slate-900 mt-0.5">
                        {test.durationMinutes} min
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-bold text-slate-500 flex items-center justify-center gap-1">
                        <Award className="w-3 h-3 text-slate-400" />
                        Total Marks
                      </div>
                      <div className="text-xs font-black text-indigo-600 mt-0.5">
                        {test.totalMarks} M
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  {test.tags && test.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3.5">
                      {test.tags.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100/90 text-slate-600 rounded-md border border-slate-200/60"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom CTA / Past Attempt Result */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  {prevAttempt ? (
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>
                        Last:{" "}
                        <strong className="text-slate-900">
                          {prevAttempt.score}/{prevAttempt.maxScore}
                        </strong>{" "}
                        ({prevAttempt.percentage}%)
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">
                      Not attempted yet
                    </span>
                  )}

                  <button
                    onClick={() => onStartTest(test)}
                    id={`btn-start-test-${test.id}`}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-2xs transition active:scale-95 cursor-pointer shrink-0"
                  >
                    <span>{prevAttempt ? "Retake" : "Start Test"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 border border-slate-200/90 text-center flex flex-col items-center">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-slate-900 mb-1">
            Generate an AI Test for this Subject
          </h3>
          <p className="text-xs text-slate-500 max-w-md mb-4">
            No static tests are currently loaded for this filter, but our CBSE AI Generator can create a customized mock test in seconds!
          </p>
          <button
            onClick={onOpenAiGenerator}
            className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs hover:bg-indigo-700 transition"
          >
            Generate Custom Test Now
          </button>
        </div>
      )}
    </div>
  );
};
