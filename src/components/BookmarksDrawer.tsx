import React from "react";
import {
  Bookmark,
  X,
  Trash2,
  BookOpen,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { Question } from "../types";

interface BookmarksDrawerProps {
  bookmarkedQuestions: Question[];
  onClose: () => void;
  onRemoveBookmark: (qId: string) => void;
  onOpenAiGuruForQuestion: (q: Question) => void;
}

export const BookmarksDrawer: React.FC<BookmarksDrawerProps> = ({
  bookmarkedQuestions,
  onClose,
  onRemoveBookmark,
  onOpenAiGuruForQuestion,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-slideLeft">
        
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bookmark className="w-5 h-5 text-indigo-400 fill-indigo-400" />
            <div>
              <h3 className="font-extrabold text-base">Saved Questions Vault</h3>
              <p className="text-xs text-slate-400">
                {bookmarkedQuestions.length} Questions saved for revision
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

        {/* Content List */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {bookmarkedQuestions.length > 0 ? (
            bookmarkedQuestions.map((q) => (
              <div
                key={q.id}
                className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-3 relative group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                    Class {q.classLevel} • {q.chapter}
                  </span>

                  <button
                    onClick={() => onRemoveBookmark(q.id)}
                    className="text-slate-400 hover:text-rose-600 transition p-1"
                    title="Remove from saved questions"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="font-bold text-slate-900 leading-snug">
                  {q.questionText}
                </p>

                <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-slate-700">
                  <div className="font-semibold text-emerald-700 mb-0.5">
                    Correct Answer ({q.correctOptionId}):
                  </div>
                  <div>
                    {q.options.find((o) => o.id === q.correctOptionId)?.text}
                  </div>
                </div>

                <div className="text-slate-600 bg-slate-100/80 p-2.5 rounded-xl text-[11px] leading-relaxed">
                  <strong>Explanation:</strong> {q.explanation}
                </div>

                <button
                  onClick={() => onOpenAiGuruForQuestion(q)}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer shadow-xs"
                >
                  <MessageSquareQuote className="w-3.5 h-3.5" />
                  <span>Ask AI Guru About this Question</span>
                </button>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <Bookmark className="w-12 h-12 stroke-1 mb-2 text-slate-300" />
              <h4 className="font-bold text-slate-700 text-sm">No Saved Questions Yet</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                During any test or review, click the bookmark icon to save tricky questions here.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
