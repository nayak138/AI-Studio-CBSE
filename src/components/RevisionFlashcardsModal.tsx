import React, { useState } from "react";
import {
  BookOpen,
  X,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Lightbulb,
  Award,
} from "lucide-react";
import { ClassLevel, SubjectId } from "../types";
import { CBSE_REVISION_FLASHCARDS } from "../data/formulaAndRevisionData";
import { CBSE_CLASSES, CBSE_SUBJECTS } from "../data/cbseCurriculum";

interface RevisionFlashcardsModalProps {
  currentClass: ClassLevel;
  onClose: () => void;
}

export const RevisionFlashcardsModal: React.FC<RevisionFlashcardsModalProps> = ({
  currentClass,
  onClose,
}) => {
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(currentClass);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | "all">("all");
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Filter cards
  const cards = CBSE_REVISION_FLASHCARDS.filter((c) => {
    if (selectedClass && c.classLevel !== selectedClass) return false;
    if (selectedSubject !== "all" && c.subjectId !== selectedSubject) return false;
    return true;
  });

  const activeCard = cards[cardIndex] || cards[0];

  const handleNext = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % (cards.length || 1));
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + (cards.length || 1)) % (cards.length || 1));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-scaleIn flex flex-col max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                CBSE Quick Revision & Formula Sheet
              </h3>
              <p className="text-xs text-slate-500">
                NCERT core formulas, reaction rules & quick memory cards
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
          <select
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(Number(e.target.value) as ClassLevel);
              setCardIndex(0);
              setIsFlipped(false);
            }}
            className="bg-slate-100 font-bold text-xs px-3 py-1.5 rounded-lg border border-slate-200"
          >
            {CBSE_CLASSES.map((c) => (
              <option key={c.level} value={c.level}>
                Class {c.level}
              </option>
            ))}
          </select>

          <span className="text-xs text-slate-400">|</span>
          <span className="text-xs font-semibold text-slate-600">
            Card {cards.length > 0 ? cardIndex + 1 : 0} of {cards.length}
          </span>
        </div>

        {/* Flashcard Body */}
        {activeCard ? (
          <div className="flex-1 flex flex-col justify-between my-2">
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className={`min-h-[260px] sm:min-h-[300px] rounded-3xl p-6 sm:p-8 border cursor-pointer transition-all duration-300 flex flex-col justify-between shadow-sm relative ${
                isFlipped
                  ? "bg-gradient-to-br from-indigo-900 to-slate-900 text-white border-indigo-700"
                  : "bg-gradient-to-br from-white to-slate-50 text-slate-900 border-slate-200 hover:border-indigo-300 hover:shadow-md"
              }`}
            >
              {/* Card Meta Header */}
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider ${
                    isFlipped ? "bg-indigo-500/30 text-indigo-200" : "bg-indigo-50 text-indigo-700"
                  }`}
                >
                  Class {activeCard.classLevel} • {activeCard.chapter}
                </span>

                <span
                  className={`text-xs font-bold flex items-center gap-1 ${
                    isFlipped ? "text-indigo-300" : "text-slate-400"
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{isFlipped ? "Click to see Question" : "Click to Reveal Formula / Rule"}</span>
                </span>
              </div>

              {/* Card Content (Front vs Back) */}
              <div className="my-6">
                {!isFlipped ? (
                  <div>
                    <h4 className="text-sm font-bold text-indigo-600 mb-2 uppercase tracking-wide">
                      {activeCard.title}
                    </h4>
                    <p className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                      {activeCard.front}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wide">
                      {activeCard.title} Solution & Formula
                    </h4>
                    <p className="text-base sm:text-lg font-bold text-white whitespace-pre-line leading-relaxed">
                      {activeCard.back}
                    </p>

                    {activeCard.formulaOrKeyRule && (
                      <div className="p-3 bg-white/10 rounded-xl text-xs sm:text-sm font-mono text-emerald-300 border border-white/10">
                        {activeCard.formulaOrKeyRule}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Exam Tip Footer */}
              <div
                className={`pt-3 border-t text-xs flex items-center gap-1.5 ${
                  isFlipped
                    ? "border-white/10 text-amber-200"
                    : "border-slate-100 text-slate-500"
                }`}
              >
                <Lightbulb className="w-4 h-4 shrink-0 text-amber-400" />
                <span>
                  <strong>Exam Tip:</strong> {activeCard.examTip || "Practice standard NCERT numericals."}
                </span>
              </div>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center justify-between pt-4">
              <button
                onClick={handlePrev}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                onClick={() => setIsFlipped(!isFlipped)}
                className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 text-xs font-bold transition cursor-pointer"
              >
                Flip Card
              </button>

              <button
                onClick={handleNext}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <span>Next Card</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500">
            No flashcards found for this class. Select Class 8, 9 or 10 above!
          </div>
        )}

      </div>
    </div>
  );
};
