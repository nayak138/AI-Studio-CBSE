import React, { useState, useEffect } from "react";
import {
  Sparkles,
  X,
  Send,
  MessageSquareQuote,
  Languages,
  BookOpen,
  HelpCircle,
  Brain,
  Lightbulb,
  CheckCircle2,
} from "lucide-react";
import { Question } from "../types";

interface AiGuruModalProps {
  question: Question | null;
  selectedOptionId?: string;
  onClose: () => void;
}

export const AiGuruModal: React.FC<AiGuruModalProps> = ({
  question,
  selectedOptionId,
  onClose,
}) => {
  const [language, setLanguage] = useState<"english" | "hinglish">("english");
  const [userQuery, setUserQuery] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "guru"; text: string }[]>([]);
  const [loading, setLoading] = useState(false);

  // Initial load auto-explanation
  useEffect(() => {
    if (!question) return;

    const fetchInitialExplanation = async () => {
      setLoading(true);
      try {
        const correctOpt = question.options.find((o) => o.id === question.correctOptionId);
        const selectedOpt = question.options.find((o) => o.id === selectedOptionId);

        const res = await fetch("/api/explain-doubt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classLevel: question.classLevel,
            subject: question.subjectId,
            questionText: question.questionText,
            options: question.options,
            correctOptionText: `${question.correctOptionId}: ${correctOpt?.text || ""}`,
            studentSelectedOptionText: selectedOpt ? `${selectedOpt.id}: ${selectedOpt.text}` : undefined,
            explanation: question.explanation,
            userQuery: "Please explain the fundamental concept behind this question step-by-step and provide a memory trick.",
            language,
          }),
        });

        const data = await res.json();
        if (data.success && data.explanation) {
          setChatHistory([{ role: "guru", text: data.explanation }]);
        } else {
          setChatHistory([
            {
              role: "guru",
              text: `### 📚 NCERT Core Solution:\n\n${question.explanation}\n\n**Key Takeaway**: Make sure to check the basic formula and units carefully!`,
            },
          ]);
        }
      } catch {
        setChatHistory([
          {
            role: "guru",
            text: `### 📚 NCERT Core Solution:\n\n${question.explanation}\n\n**Exam Tip**: Remember the standard CBSE definition from NCERT ${question.chapter}.`,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialExplanation();
  }, [question, language]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || userQuery;
    if (!textToSend.trim() || !question || loading) return;

    const newHistory = [...chatHistory, { role: "user" as const, text: textToSend }];
    setChatHistory(newHistory);
    setUserQuery("");
    setLoading(true);

    try {
      const correctOpt = question.options.find((o) => o.id === question.correctOptionId);
      const res = await fetch("/api/explain-doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel: question.classLevel,
          subject: question.subjectId,
          questionText: question.questionText,
          options: question.options,
          correctOptionText: `${question.correctOptionId}: ${correctOpt?.text || ""}`,
          explanation: question.explanation,
          userQuery: textToSend,
          language,
        }),
      });

      const data = await res.json();
      if (data.success && data.explanation) {
        setChatHistory([...newHistory, { role: "guru", text: data.explanation }]);
      } else {
        setChatHistory([
          ...newHistory,
          {
            role: "guru",
            text: "Great question! Review the standard NCERT explanation above, and practice similar problems in your textbook exercise.",
          },
        ]);
      }
    } catch {
      setChatHistory([
        ...newHistory,
        {
          role: "guru",
          text: "I could not connect right now, but remember: always identify given variables and write the formula first in CBSE exams!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!question) return null;

  const quickPrompts = [
    "Give me an easy real-world analogy for this",
    "Why are the other 3 options incorrect?",
    "Give me a memory trick or mnemonic for exam",
    "What is the exact NCERT formula needed here?",
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full h-[90vh] max-h-[700px] flex flex-col shadow-2xl border border-slate-100 overflow-hidden animate-scaleIn">
        
        {/* Modal Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-center text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg">CBSE AI Guru</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/20 text-indigo-100 uppercase tracking-wider">
                  Class {question.classLevel} Tutor
                </span>
              </div>
              <p className="text-xs text-indigo-200 truncate max-w-xs sm:max-w-md">
                {question.chapter}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === "english" ? "hinglish" : "english")}
              className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/20 transition cursor-pointer"
              title="Toggle English / Hinglish"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{language === "english" ? "English" : "Hinglish (हिंदी)"}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Question Context Banner */}
        <div className="p-3.5 bg-indigo-50/70 border-b border-indigo-100 text-xs text-slate-800 shrink-0">
          <div className="font-bold text-indigo-950 mb-0.5 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
            <span>Question in Discussion:</span>
          </div>
          <p className="line-clamp-2 text-slate-700 font-medium">
            {question.questionText}
          </p>
        </div>

        {/* Chat / Explanation Messages Scroll Area */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-slate-50">
          {chatHistory.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none font-medium"
                    : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-none prose prose-sm max-w-none"
                }`}
              >
                {msg.role === "guru" && (
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 mb-2 pb-1.5 border-b border-slate-100">
                    <Brain className="w-3.5 h-3.5" />
                    <span>CBSE Guru Explanation</span>
                  </div>
                )}
                <div className="whitespace-pre-line select-text">
                  {msg.text}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl rounded-tl-none p-4 border border-slate-200 text-xs text-slate-500 flex items-center gap-2 shadow-2xs">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
                <span>AI Guru is crafting your step-by-step explanation...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Follow-up Chips */}
        <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto shrink-0">
          <span className="text-[11px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
            <Lightbulb className="w-3 h-3 text-amber-500" />
            Quick:
          </span>
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt)}
              disabled={loading}
              className="text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-200 transition shrink-0 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Box Footer */}
        <div className="p-3.5 bg-white border-t border-slate-200 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder="Ask a specific doubt (e.g. 'Can you explain step 2 in simpler terms?')..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
              id="input-ask-ai-guru"
            />
            <button
              type="submit"
              disabled={!userQuery.trim() || loading}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              id="btn-send-doubt"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
