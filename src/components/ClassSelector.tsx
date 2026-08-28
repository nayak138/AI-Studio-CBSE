import React from "react";
import { ClassLevel } from "../types";
import { CBSE_CLASSES } from "../data/cbseCurriculum";
import { Sparkles, CheckCircle2 } from "lucide-react";

interface ClassSelectorProps {
  currentClass: ClassLevel;
  onSelectClass: (c: ClassLevel) => void;
}

export const ClassSelector: React.FC<ClassSelectorProps> = ({
  currentClass,
  onSelectClass,
}) => {
  const currentClassInfo = CBSE_CLASSES.find((c) => c.level === currentClass);

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              Select Your CBSE Class
            </h2>
            <span className="text-[11px] px-2 py-0.5 rounded-md font-bold bg-slate-100 text-slate-700 border border-slate-200">
              NCERT 2026-27 Syllabus
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Full curriculum practice tests, chapter assessments & official board pattern mock exams.
          </p>
        </div>

        {/* Selected Class Stage Badge */}
        {currentClassInfo && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold self-start md:self-auto">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Active: <strong className="text-indigo-600">{currentClassInfo.title}</strong> ({currentClassInfo.stage} • {currentClassInfo.availableSubjects.length} Subjects)</span>
          </div>
        )}
      </div>

      {/* Class Selector Bento Tiles Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
        {CBSE_CLASSES.map((cls) => {
          const isSelected = cls.level === currentClass;
          return (
            <button
              key={cls.level}
              onClick={() => onSelectClass(cls.level)}
              id={`class-pill-btn-${cls.level}`}
              className={`relative flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border transition duration-150 cursor-pointer text-center group ${
                isSelected
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                  : "bg-slate-50/70 hover:bg-slate-100 text-slate-700 border-slate-200/80 hover:border-slate-300"
              }`}
            >
              {isSelected && (
                <div className="absolute top-1.5 right-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                </div>
              )}
              <span className={`text-base font-extrabold ${isSelected ? "text-white" : "text-slate-900"}`}>
                Class {cls.level}
              </span>
              <span
                className={`text-[10px] font-semibold mt-0.5 px-1.5 py-0.2 rounded-md ${
                  isSelected
                    ? "bg-indigo-700 text-indigo-100"
                    : "bg-slate-200/70 text-slate-600"
                }`}
              >
                {cls.stage}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
