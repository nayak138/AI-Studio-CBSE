import React from "react";
import {
  GraduationCap,
  Flame,
  Bookmark,
  History,
  Sparkles,
  BookMarked,
  BookOpen,
} from "lucide-react";
import { ClassLevel, StudentProfile } from "../types";
import { CBSE_CLASSES } from "../data/cbseCurriculum";

interface HeaderProps {
  currentClass: ClassLevel;
  onSelectClass: (c: ClassLevel) => void;
  profile: StudentProfile;
  onOpenAiGenerator: () => void;
  onOpenBookmarks: () => void;
  onOpenHistory: () => void;
  onOpenFlashcards: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentClass,
  onSelectClass,
  profile,
  onOpenAiGenerator,
  onOpenBookmarks,
  onOpenHistory,
  onOpenFlashcards,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900">
                  CBSE<span className="text-indigo-600">MockMaster</span>
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200/90 rounded-md">
                  Class 1 - 10
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden md:block">
                NCERT 2026-27 Pattern • All Subjects • AI Test Prep
              </p>
            </div>
          </div>

          {/* Class Quick Switcher */}
          <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/70 overflow-x-auto max-w-[280px] sm:max-w-none">
            <span className="text-xs font-bold text-slate-500 pl-2 pr-1 hidden lg:inline">
              Class:
            </span>
            <select
              value={currentClass}
              onChange={(e) => onSelectClass(Number(e.target.value) as ClassLevel)}
              className="bg-white text-slate-900 font-bold text-xs sm:text-sm px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              id="class-selector-dropdown"
            >
              {CBSE_CLASSES.map((c) => (
                <option key={c.level} value={c.level}>
                  {c.title} ({c.stage})
                </option>
              ))}
            </select>
          </div>

          {/* Action Tools: AI Generator, Flashcards, Bookmarks, Streak */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* AI Generator Button */}
            <button
              onClick={onOpenAiGenerator}
              id="btn-open-ai-generator"
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition duration-150 active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">AI Test Gen</span>
              <span className="sm:hidden">AI Gen</span>
            </button>

            {/* Quick Revision Flashcards */}
            <button
              onClick={onOpenFlashcards}
              title="NCERT Formula & Revision Sheet"
              id="btn-open-flashcards"
              className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 text-xs sm:text-sm font-bold text-slate-700 bg-slate-100/90 hover:bg-slate-200/90 border border-slate-200/70 rounded-xl transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span className="hidden md:inline">Formulae</span>
            </button>

            {/* Bookmarks */}
            <button
              onClick={onOpenBookmarks}
              title="Saved Questions Vault"
              id="btn-open-bookmarks"
              className="relative p-2 sm:p-2.5 text-slate-700 hover:text-indigo-600 bg-slate-100/90 hover:bg-slate-200/90 border border-slate-200/70 rounded-xl transition cursor-pointer"
            >
              <Bookmark className="w-4 h-4" />
              {profile.bookmarkedQuestionIds.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {profile.bookmarkedQuestionIds.length}
                </span>
              )}
            </button>

            {/* Past Test History */}
            <button
              onClick={onOpenHistory}
              title="Test Attempts & Performance"
              id="btn-open-history"
              className="p-2 sm:p-2.5 text-slate-700 hover:text-indigo-600 bg-slate-100/90 hover:bg-slate-200/90 border border-slate-200/70 rounded-xl transition cursor-pointer"
            >
              <History className="w-4 h-4" />
            </button>

            {/* Daily Streak & XP Bento Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50/80 border border-amber-200/80 rounded-xl text-amber-900 font-bold text-xs">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
              <span>{profile.streakDays}d</span>
              <span className="text-amber-300">|</span>
              <span className="text-indigo-700">{profile.xp} XP</span>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
};
