import React from "react";
import {
  History,
  X,
  Award,
  Clock,
  Target,
  RotateCcw,
  Flame,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { TestAttempt, StudentProfile } from "../types";
import { CBSE_SUBJECTS } from "../data/cbseCurriculum";

interface HistoryStatsDrawerProps {
  attempts: TestAttempt[];
  profile: StudentProfile;
  onClose: () => void;
  onSelectAttemptForReview: (attempt: TestAttempt) => void;
}

export const HistoryStatsDrawer: React.FC<HistoryStatsDrawerProps> = ({
  attempts,
  profile,
  onClose,
  onSelectAttemptForReview,
}) => {
  const totalAttempts = attempts.length;
  const avgPercentage =
    totalAttempts > 0
      ? Math.round(attempts.reduce((acc, a) => acc + a.percentage, 0) / totalAttempts)
      : 0;

  const totalQuestionsSolved = attempts.reduce((acc, a) => acc + a.answeredCount, 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col animate-slideLeft">
        
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-extrabold text-base">Test History & Analytics</h3>
              <p className="text-xs text-slate-400">
                Track your performance progress & test attempts
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Summary Metric Cards */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 grid grid-cols-3 gap-2.5 shrink-0">
          <div className="bg-white p-3 rounded-xl border border-slate-200 text-center">
            <div className="text-[10px] font-bold text-slate-500 uppercase">Tests Taken</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">{totalAttempts}</div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200 text-center">
            <div className="text-[10px] font-bold text-indigo-600 uppercase">Avg Score</div>
            <div className="text-xl font-black text-indigo-600 mt-0.5">{avgPercentage}%</div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200 text-center">
            <div className="text-[10px] font-bold text-emerald-600 uppercase">Qs Solved</div>
            <div className="text-xl font-black text-emerald-600 mt-0.5">{totalQuestionsSolved}</div>
          </div>
        </div>

        {/* Attempts History List */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-2">
            Past Mock Attempts
          </h4>

          {attempts.length > 0 ? (
            attempts.map((att) => {
              const sub = CBSE_SUBJECTS[att.subjectId];
              return (
                <div
                  key={att.attemptId}
                  className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-indigo-300 transition shadow-2xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                        Class {att.classLevel}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {sub?.name || "Subject"}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-extrabold px-2 py-0.5 rounded-lg ${
                        att.percentage >= 75
                          ? "bg-emerald-100 text-emerald-800"
                          : att.percentage >= 50
                          ? "bg-blue-100 text-blue-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {att.percentage}% ({att.score}/{att.maxScore} M)
                    </span>
                  </div>

                  <h5 className="font-bold text-sm text-slate-900 line-clamp-1">
                    {att.testTitle}
                  </h5>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {new Date(att.completedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      <span>•</span>
                      <span>{Math.round(att.timeSpentSeconds / 60)} min</span>
                    </div>

                    <button
                      onClick={() => {
                        onSelectAttemptForReview(att);
                        onClose();
                      }}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                    >
                      View Report →
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-center text-slate-400">
              <p className="text-xs text-slate-500">
                You haven't completed any tests yet. Start one from the dashboard!
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
