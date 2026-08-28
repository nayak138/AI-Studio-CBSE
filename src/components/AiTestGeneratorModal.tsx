import React, { useState } from "react";
import {
  Sparkles,
  X,
  Play,
  Layers,
  HelpCircle,
  Clock,
  BookOpen,
  Sliders,
  AlertCircle,
} from "lucide-react";
import { ClassLevel, SubjectId, MockTest, Question } from "../types";
import { CBSE_CLASSES, CBSE_SUBJECTS, CLASS_CHAPTER_MAP } from "../data/cbseCurriculum";

interface AiTestGeneratorModalProps {
  initialClass: ClassLevel;
  initialSubject?: SubjectId | "all";
  onClose: () => void;
  onTestGenerated: (test: MockTest) => void;
}

export const AiTestGeneratorModal: React.FC<AiTestGeneratorModalProps> = ({
  initialClass,
  initialSubject,
  onClose,
  onTestGenerated,
}) => {
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(initialClass);
  const classMeta = CBSE_CLASSES.find((c) => c.level === selectedClass);
  
  const defaultSub =
    initialSubject && initialSubject !== "all" && classMeta?.availableSubjects.includes(initialSubject)
      ? initialSubject
      : (classMeta?.availableSubjects[0] || "math");

  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(defaultSub);
  const [selectedChapter, setSelectedChapter] = useState<string>("Full Syllabus (All Chapters)");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [customInstructions, setCustomInstructions] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Chapters list for chosen class & subject
  const availableChapters = [
    "Full Syllabus (All Chapters)",
    ...(CLASS_CHAPTER_MAP[selectedClass]?.[selectedSubject] ||
      CBSE_SUBJECTS[selectedSubject]?.chapters ||
      []),
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);

    const subjectMeta = CBSE_SUBJECTS[selectedSubject];
    const chapterParam =
      selectedChapter === "Full Syllabus (All Chapters)" ? undefined : selectedChapter;

    try {
      const response = await fetch("/api/generate-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel: selectedClass,
          subject: subjectMeta?.name || selectedSubject,
          chapter: chapterParam,
          difficulty,
          questionCount,
          customInstructions,
        }),
      });

      const resData = await response.json();

      if (resData.success && resData.data && resData.data.questions?.length > 0) {
        const generatedQuestions: Question[] = resData.data.questions.map((q: any, idx: number) => ({
          id: `ai-q-${Date.now()}-${idx}`,
          classLevel: selectedClass,
          subjectId: selectedSubject,
          chapter: q.chapter || chapterParam || "Core Concepts",
          questionText: q.questionText,
          passage: q.passage || undefined,
          options: q.options || [
            { id: "A", text: "Option A" },
            { id: "B", text: "Option B" },
            { id: "C", text: "Option C" },
            { id: "D", text: "Option D" },
          ],
          correctOptionId: q.correctOptionId || "A",
          explanation: q.explanation || "Step-by-step NCERT solution.",
          hint: q.hint || undefined,
          difficulty: q.difficulty || difficulty,
          type: "mcq",
          marks: q.marks || 1,
          ncertReference: q.ncertReference || `NCERT Class ${selectedClass} ${subjectMeta?.name}`,
        }));

        const newTest: MockTest = {
          id: `ai-test-${Date.now()}`,
          title: resData.data.testTitle || `Class ${selectedClass} ${subjectMeta?.name} AI Mock Test`,
          description: `Custom generated test covering ${selectedChapter} at ${difficulty.toUpperCase()} difficulty.`,
          classLevel: selectedClass,
          subjectId: selectedSubject,
          chapter: chapterParam,
          questions: generatedQuestions,
          durationMinutes: resData.data.durationMinutes || Math.max(10, questionCount * 2),
          totalMarks: generatedQuestions.reduce((acc, q) => acc + q.marks, 0),
          isAIGenerated: true,
          tags: ["AI Generated", subjectMeta?.name || "Subject", difficulty],
        };

        onTestGenerated(newTest);
      } else {
        throw new Error(resData.error || "Failed to generate test questions.");
      }
    } catch (err: any) {
      console.warn("AI Generation fallback:", err);
      setError(
        "Could not generate live test with AI. You can still practice any of our 50+ pre-built verified tests!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-scaleIn max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-100">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                CBSE AI Mock Test Generator
              </h3>
              <p className="text-xs text-slate-500">
                Generate an exam-standard test for any Class, Subject & Topic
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

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Configuration Form */}
        <div className="space-y-4">
          
          {/* Class & Subject Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target CBSE Class:
              </label>
              <select
                value={selectedClass}
                onChange={(e) => {
                  const newCls = Number(e.target.value) as ClassLevel;
                  setSelectedClass(newCls);
                  const meta = CBSE_CLASSES.find((c) => c.level === newCls);
                  if (meta && !meta.availableSubjects.includes(selectedSubject)) {
                    setSelectedSubject(meta.availableSubjects[0] || "math");
                  }
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                id="select-ai-class"
              >
                {CBSE_CLASSES.map((c) => (
                  <option key={c.level} value={c.level}>
                    {c.title} ({c.stage})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Subject:
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as SubjectId)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                id="select-ai-subject"
              >
                {classMeta?.availableSubjects.map((subId) => (
                  <option key={subId} value={subId}>
                    {CBSE_SUBJECTS[subId]?.name || subId}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Chapter / Topic Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Chapter / Focus Topic:
            </label>
            <select
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              id="select-ai-chapter"
            >
              {availableChapters.map((ch, idx) => (
                <option key={idx} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </div>

          {/* Question Count & Difficulty */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Number of Questions:
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                {[5, 10, 15].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionCount(num)}
                    className={`py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                      questionCount === num
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {num} Qs
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Difficulty Level:
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                {(["easy", "medium", "hard"] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`py-1 text-xs font-bold rounded-lg transition capitalize cursor-pointer ${
                      difficulty === diff
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Custom Teacher/Student Guidance */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Custom Exam Guidance (Optional):
            </label>
            <input
              type="text"
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="e.g. Include Assertion-Reasoning & Word problems only"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              id="input-ai-custom-instructions"
            />
          </div>

        </div>

        {/* Footer Actions */}
        <div className="pt-5 mt-6 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleGenerate}
            disabled={loading}
            id="btn-generate-ai-test-submit"
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className={`w-4 h-4 text-amber-300 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Generating CBSE Test..." : "Generate & Start Test"}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
