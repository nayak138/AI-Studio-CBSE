import React from "react";
import {
  Calculator,
  FlaskConical,
  Globe2,
  BookOpen,
  Languages,
  Trees,
  Cpu,
  Scroll,
  Sparkles,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { ClassLevel, SubjectId } from "../types";
import { CBSE_CLASSES, CBSE_SUBJECTS, CLASS_CHAPTER_MAP } from "../data/cbseCurriculum";

interface SubjectGridProps {
  currentClass: ClassLevel;
  selectedSubject: SubjectId | "all";
  onSelectSubject: (s: SubjectId | "all") => void;
  availableTestCounts: Record<string, number>;
}

export const SubjectGrid: React.FC<SubjectGridProps> = ({
  currentClass,
  selectedSubject,
  onSelectSubject,
  availableTestCounts,
}) => {
  const currentClassInfo = CBSE_CLASSES.find((c) => c.level === currentClass);
  const applicableSubjectIds = currentClassInfo?.availableSubjects || [];

  const getSubjectIcon = (iconName: string, className = "w-5 h-5 sm:w-6 sm:h-6") => {
    switch (iconName) {
      case "Calculator":
        return <Calculator className={className} />;
      case "FlaskConical":
        return <FlaskConical className={className} />;
      case "Globe2":
        return <Globe2 className={className} />;
      case "BookOpen":
        return <BookOpen className={className} />;
      case "Languages":
        return <Languages className={className} />;
      case "Trees":
        return <Trees className={className} />;
      case "Cpu":
        return <Cpu className={className} />;
      case "Scroll":
        return <Scroll className={className} />;
      default:
        return <Sparkles className={className} />;
    }
  };

  return (
    <div className="mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <span>Subjects for Class {currentClass}</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
              {applicableSubjectIds.length} Subjects
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Select a subject to explore chapter tests, NCERT exemplar problems, and full syllabus papers.
          </p>
        </div>

        {/* All Subjects Filter Toggle */}
        <button
          onClick={() => onSelectSubject("all")}
          id="btn-filter-all-subjects"
          className={`self-start sm:self-auto px-3.5 py-1.5 rounded-xl text-xs font-bold transition border cursor-pointer ${
            selectedSubject === "all"
              ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
              : "bg-white text-slate-700 border-slate-200/90 hover:bg-slate-50"
          }`}
        >
          View All Subjects
        </button>
      </div>

      {/* Bento Grid of Subject Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {applicableSubjectIds.map((subId) => {
          const subject = CBSE_SUBJECTS[subId];
          if (!subject) return null;

          const isSelected = selectedSubject === subId;
          const chapters = CLASS_CHAPTER_MAP[currentClass]?.[subId] || subject.chapters || [];
          const testCount = availableTestCounts[subId] || 1;

          return (
            <div
              key={subId}
              onClick={() => onSelectSubject(subId)}
              id={`subject-card-${subId}`}
              className={`group relative rounded-2xl p-4 sm:p-5 border transition duration-150 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "bg-white border-indigo-600 ring-2 ring-indigo-500/20 shadow-xs"
                  : "bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-2xs"
              }`}
            >
              {isSelected && (
                <div className="absolute top-3.5 right-3.5 text-indigo-600 bg-indigo-50 rounded-full p-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              )}

              <div>
                <div className="flex items-center gap-3 mb-2.5">
                  <div className={`p-2.5 rounded-xl ${subject.bgColor} ${subject.color} border ${subject.borderColor}`}>
                    {getSubjectIcon(subject.iconName)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                      {subject.name}
                    </h3>
                    {subject.hindiName && (
                      <span className="text-[11px] font-semibold text-slate-500">
                        {subject.hindiName}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-3.5 leading-relaxed">
                  {subject.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-500 font-semibold">
                  <span>{chapters.length} Chapters</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-indigo-600 font-bold">{testCount} Tests</span>
                </div>

                <div className="flex items-center text-slate-500 group-hover:text-indigo-600 font-bold transition gap-0.5">
                  <span>Explore</span>
                  <ChevronRight className="w-3.5 h-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
