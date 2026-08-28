import { FlashcardItem } from "../types";

export const CBSE_REVISION_FLASHCARDS: FlashcardItem[] = [
  // Class 10 Science
  {
    id: "f-c10-s-1",
    classLevel: 10,
    subjectId: "science",
    chapter: "Light - Reflection & Refraction",
    title: "Mirror & Lens Formulae",
    front: "What is the Mirror Formula and Lens Formula with Sign Convention?",
    back: "Mirror Formula: 1/f = 1/v + 1/u (Magnification m = -v/u = h'/h)\nLens Formula: 1/f = 1/v - 1/u (Magnification m = +v/u = h'/h)",
    formulaOrKeyRule: "Concave mirror: f is negative (-). Convex mirror: f is positive (+). Real image: v is negative for mirrors, positive for lenses.",
    examTip: "Always convert all distances to standard SI units (cm or m) and pay close attention to negative signs of u.",
  },
  {
    id: "f-c10-s-2",
    classLevel: 10,
    subjectId: "science",
    chapter: "Electricity",
    title: "Ohm's Law & Power Formulae",
    front: "State Ohm's Law and the four formulae for Electric Power (P).",
    back: "Ohm's Law: V = I × R (at constant temperature)\nPower Formulae:\n1. P = V × I\n2. P = I² × R\n3. P = V² / R\n4. P = Work / Time (E / t)",
    formulaOrKeyRule: "1 kWh = 1 Commercial Unit of Electricity = 3.6 × 10⁶ Joules",
    examTip: "In series circuit, Current (I) is constant. In parallel circuit, Potential Difference (V) is constant.",
  },
  {
    id: "f-c10-s-3",
    classLevel: 10,
    subjectId: "science",
    chapter: "Chemical Reactions",
    title: "Redox Reaction: Oxidation vs Reduction",
    front: "How do you identify Oxidized substance and Reducing Agent?",
    back: "Oxidation = Gain of Oxygen OR Loss of Hydrogen OR Loss of Electrons\nReduction = Loss of Oxygen OR Gain of Hydrogen OR Gain of Electrons\n*Reducing Agent*: The substance that undergoes oxidation itself!",
    formulaOrKeyRule: "ZnO + C → Zn + CO (C is oxidized to CO, so C is the Reducing Agent; ZnO is reduced, so ZnO is Oxidizing Agent)",
    examTip: "CBSE favorite 1-mark question: identify both the substance reduced and the oxidizing agent.",
  },

  // Class 10 Math
  {
    id: "f-c10-m-1",
    classLevel: 10,
    subjectId: "math",
    chapter: "Trigonometric Identities",
    title: "Core Trigonometric Identities",
    front: "What are the 3 fundamental Pythagorean trigonometric identities?",
    back: "1. sin² θ + cos² θ = 1\n2. 1 + tan² θ = sec² θ  ⇒  sec² θ - tan² θ = 1\n3. 1 + cot² θ = cosec² θ  ⇒  cosec² θ - cot² θ = 1",
    formulaOrKeyRule: "Values to memorize: sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2, tan 45° = 1, tan 60° = √3",
    examTip: "If you see (sec θ - tan θ), remember it is the reciprocal of (sec θ + tan θ).",
  },
  {
    id: "f-c10-m-2",
    classLevel: 10,
    subjectId: "math",
    chapter: "Quadratic Equations",
    title: "Discriminant & Nature of Roots",
    front: "How does Discriminant D = b² - 4ac decide nature of roots in ax² + bx + c = 0?",
    back: "• D > 0: Two distinct real roots [x = (-b ± √D) / 2a]\n• D = 0: Two equal and real roots [x = -b / 2a]\n• D < 0: No real roots (roots are imaginary)",
    formulaOrKeyRule: "Sum of roots α + β = -b/a. Product of roots αβ = c/a.",
    examTip: "For 'equal roots' question in board exams, immediately equate b² - 4ac = 0 to find unknown 'k'.",
  },

  // Class 9 Science & Math
  {
    id: "f-c9-s-1",
    classLevel: 9,
    subjectId: "science",
    chapter: "Motion",
    title: "Three Equations of Uniformly Accelerated Motion",
    front: "What are Newton's 3 Equations of Motion?",
    back: "1. v = u + at\n2. s = ut + 1/2 at²\n3. v² = u² + 2as",
    formulaOrKeyRule: "u = initial velocity, v = final velocity, a = acceleration, t = time, s = displacement / distance",
    examTip: "If object starts from rest, u = 0. If object stops or brakes applied, v = 0.",
  },

  // Class 6-8 Math
  {
    id: "f-c8-m-1",
    classLevel: 8,
    subjectId: "math",
    chapter: "Algebraic Identities",
    title: "Core Standard Algebraic Identities",
    front: "List the 4 key algebraic identities for Class 8-10.",
    back: "1. (a + b)² = a² + 2ab + b²\n2. (a - b)² = a² - 2ab + b²\n3. (a + b)(a - b) = a² - b²\n4. (x + a)(x + b) = x² + (a + b)x + ab",
    formulaOrKeyRule: "(a + b + c)² = a² + b² + c² + 2ab + 2bc + 2ca",
    examTip: "Useful for mental math shortcuts like 98² = (100 - 2)² = 10000 - 400 + 4 = 9604.",
  },
];
