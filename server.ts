import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy initialization of Gemini Client
let genAIClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      genAIClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return genAIClient;
}

// Health check endpoint
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    time: new Date().toISOString(),
  });
});

// API: Generate Custom CBSE Mock Test Questions
app.post("/api/generate-test", async (req: Request, res: Response) => {
  try {
    const {
      classLevel,
      subject,
      chapter,
      difficulty = "medium",
      questionCount = 10,
      customInstructions = "",
    } = req.body;

    if (!classLevel || !subject) {
      res.status(400).json({ error: "classLevel and subject are required" });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured.",
        fallbackNeeded: true,
      });
      return;
    }

    const prompt = `You are a senior CBSE curriculum exam setter and NCERT textbook master.
Generate a high-quality CBSE Mock Test with exactly ${questionCount} multiple-choice / conceptual questions tailored for CBSE Class ${classLevel} in subject "${subject}".
${chapter ? `Focused primarily on Chapter/Topic: "${chapter}".` : "Covering balanced key chapters from the official CBSE/NCERT curriculum."}
Difficulty Level: ${difficulty}.
${customInstructions ? `Additional Teacher Guidance: ${customInstructions}` : ""}

Ensure:
1. Tone and vocabulary are strictly age-appropriate for CBSE Class ${classLevel} (e.g. Class 1-3 should be friendly, clear and concrete; Class 9-10 should include standard CBSE board pattern, assertion-reasoning or conceptual word problems).
2. All 4 options must be distinct, realistic, and have exactly one unambiguous correct option.
3. Provide a clear, step-by-step NCERT-aligned explanation for every question.
4. Specify the relevant NCERT chapter/concept name.

Generate exactly ${questionCount} questions conforming strictly to the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction:
          "You are an expert CBSE exam question creator. Always provide strictly valid, pedagogically accurate questions matching the latest CBSE curriculum syllabus.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            testTitle: {
              type: Type.STRING,
              description: "A clear title for this test",
            },
            durationMinutes: {
              type: Type.INTEGER,
              description: "Recommended duration in minutes",
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  chapter: { type: Type.STRING },
                  questionText: { type: Type.STRING },
                  passage: {
                    type: Type.STRING,
                    description: "Optional case study passage or story context if applicable, else empty",
                  },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING, description: "e.g. A, B, C, D" },
                        text: { type: Type.STRING },
                      },
                      required: ["id", "text"],
                    },
                  },
                  correctOptionId: { type: Type.STRING, description: "A, B, C, or D" },
                  explanation: { type: Type.STRING },
                  hint: { type: Type.STRING },
                  difficulty: { type: Type.STRING, description: "easy, medium, or hard" },
                  marks: { type: Type.INTEGER },
                  ncertReference: { type: Type.STRING },
                },
                required: [
                  "id",
                  "chapter",
                  "questionText",
                  "options",
                  "correctOptionId",
                  "explanation",
                  "difficulty",
                  "marks",
                ],
              },
            },
          },
          required: ["testTitle", "durationMinutes", "questions"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI model");
    }

    const data = JSON.parse(text);
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("Error generating test:", error);
    res.status(500).json({
      error: error?.message || "Failed to generate mock test",
      fallbackNeeded: true,
    });
  }
});

// API: Ask AI Guru / CBSE Tutor for Doubt Resolution
app.post("/api/explain-doubt", async (req: Request, res: Response) => {
  try {
    const {
      classLevel,
      subject,
      questionText,
      options,
      correctOptionText,
      studentSelectedOptionText,
      explanation,
      userQuery,
      language = "english", // "english" | "hinglish"
    } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured.",
      });
      return;
    }

    const prompt = `You are "CBSE Guru", an encouraging, friendly, and brilliant NCERT school tutor helping a CBSE Class ${classLevel} student.

Context:
- Subject: ${subject}
- Class Level: CBSE Class ${classLevel}
- Question: "${questionText}"
- Options: ${JSON.stringify(options)}
- Correct Answer: "${correctOptionText}"
${studentSelectedOptionText ? `- Student's Selected Answer: "${studentSelectedOptionText}" (which was incorrect)` : ""}
- Standard NCERT Solution: "${explanation || "N/A"}"
- Student's Specific Doubt/Question: "${userQuery || "Can you explain why this is the answer step-by-step with simple examples?"}"
- Preferred Language Mode: ${language === "hinglish" ? "Hinglish (mix of simple English and conversational Hindi in Latin script, e.g. 'Dekho, yahan formula use hoga...')" : "Simple, clear English with warm encouraging tone"}

Provide a structured, engaging explanation:
1. **Core Concept in Simple Words**: Break down the foundational principle using an age-appropriate real-world analogy.
2. **Step-by-Step Breakdown**: Walk through the calculation or logic clearly.
3. **Common Trap / Why Other Options Are Wrong**: Explain why a student might make a mistake here.
4. **Memory Trick / Pro-Tip for CBSE Exams**: A quick mnemonic, formula tip, or key word to remember for school exams!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction:
          "You are an empathetic, patient, and highly skilled CBSE teacher. Keep explanations crystal clear, encouraging, structured with markdown bolding and bullet points.",
      },
    });

    res.json({
      success: true,
      explanation: response.text,
    });
  } catch (error: any) {
    console.error("Error in AI tutor:", error);
    res.status(500).json({
      error: error?.message || "Failed to get AI explanation",
    });
  }
});

// API: Performance Diagnostic & AI Study Plan
app.post("/api/diagnose-performance", async (req: Request, res: Response) => {
  try {
    const { classLevel, subject, score, maxScore, percentage, weakChapters, strongChapters, totalTimeSeconds } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: "Gemini not available" });
      return;
    }

    const prompt = `A CBSE Class ${classLevel} student just completed a ${subject} mock test.
Results:
- Score: ${score} / ${maxScore} (${percentage}%)
- Total Time: ${Math.round(totalTimeSeconds / 60)} minutes
- Strong Chapters: ${strongChapters?.join(", ") || "General concepts"}
- Weak / Needs Improvement Chapters: ${weakChapters?.join(", ") || "Needs overall revision"}

Provide a personalized 3-point motivating feedback:
1. **Strengths & Appreciation**: Celebrate their strong areas with positive reinforcement.
2. **Targeted Revision Plan**: Concrete advice on what NCERT chapter examples/exercises to review next.
3. **Topper Exam Strategy**: One specific CBSE exam technique (e.g. time management, rough work neatness, key formula checking) to boost their score next time.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    res.json({ success: true, feedback: response.text });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || "Error generating diagnostic" });
  }
});

// Server boot with Vite middleware for dev or static serving for prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CBSE Mock Test Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
