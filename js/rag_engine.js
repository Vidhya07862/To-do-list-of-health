/**
 * RAG Engine (Retrieval Augmented Generation Simulation)
 *
 * In a real-world scenario, this would:
 * 1. Convert user query to vector embedding.
 * 2. Search a vector database (Pinecone, Milvus) for similar chunks.
 * 3. Send chunks + query to LLM (Gemini/GPT) to generate a response.
 *
 * Here, we simulate this fully client-side:
 * 1. Knowledge Base: A rich JSON array of exercises.
 * 2. Retrieval: Keyword matching with scoring (simulating vector similarity).
 * 3. Generation: Template-based response construction.
 */

const KNOWLEDGE_BASE = [
  {
    id: "ex_001",
    name: "Push Up",
    target: ["chest", "arms", "triceps", "upper body"],
    goal: ["strength", "muscle building", "general fitness"],
    difficulty: "Beginner",
    description:
      "A classic bodyweight exercise. Keep your back straight and lower your chest to the floor.",
  },
  {
    id: "ex_002",
    name: "Squat",
    target: ["legs", "glutes", "quads", "lower body"],
    goal: ["strength", "weight loss", "toning"],
    difficulty: "Beginner",
    description:
      "Stand shoulder-width apart. Lower your hips back and down as if sitting in a chair.",
  },
  {
    id: "ex_003",
    name: "Plank",
    target: ["core", "abs", "stomach", "back"],
    goal: ["stability", "core strength", "flat stomach"],
    difficulty: "Intermediate",
    description:
      "Hold a push-up position on your elbows. Keep your body in a straight line.",
  },
  {
    id: "ex_004",
    name: "Lunges",
    target: ["legs", "glutes", "balance"],
    goal: ["toning", "leg strength"],
    difficulty: "Beginner",
    description:
      "Step forward with one leg and lower your hips until both knees are bent at 90 degrees.",
  },
  {
    id: "ex_005",
    name: "Burpees",
    target: ["full body", "cardio", "stamina"],
    goal: ["weight loss", "hiit", "fat burn"],
    difficulty: "Advanced",
    description:
      "A full body exercise used in strength training and as an aerobic exercise.",
  },
  {
    id: "ex_006",
    name: "Cobra Stretch",
    target: ["back", "spine", "mobility"],
    goal: ["flexibility", "back pain relief", "relaxation"],
    difficulty: "Beginner",
    description:
      "Lie on your stomach and push your chest up with your hands, arching your back gently.",
  },
  {
    id: "ex_007",
    name: "Child's Pose",
    target: ["back", "shoulders", "mind"],
    goal: ["stretching", "relaxation", "stress relief"],
    difficulty: "Beginner",
    description:
      "Kneel and sit on your heels, then fold forward, resting your forehead on the floor.",
  },
  {
    id: "ex_008",
    name: "Dumbbell Row",
    target: ["back", "biceps", "lats"],
    goal: ["strength", "muscle building"],
    difficulty: "Intermediate",
    description:
      "Bend forward at waist, holding a weight in one hand. Pull it up to your side.",
  },
  {
    id: "ex_009",
    name: "Jumping Jacks",
    target: ["full body", "cardio"],
    goal: ["warm up", "cardio", "calorie burn"],
    difficulty: "Beginner",
    description:
      "Jump to a position with legs spread wide and hands touching overhead, then return.",
  },
  {
    id: "ex_010",
    name: "Glute Bridges",
    target: ["glutes", "lower back"],
    goal: ["toning", "strength", "posterior chain"],
    difficulty: "Beginner",
    description:
      "Lie on back, knees bent. Lift hips off the floor until knees, hips, and shoulders aligned.",
  },
];

class RagEngine {
  constructor() {
    this.kb = KNOWLEDGE_BASE;
  }

  /**
   * Simulates Vector Search
   * calculating a relevance score based on keyword overlap.
   */
  retrieve(query) {
    const queryTerms = query.toLowerCase().split(" ");

    // Score each document
    const scoredDocs = this.kb.map((doc) => {
      let score = 0;
      const fullText = `${doc.name} ${doc.target.join(" ")} ${doc.goal.join(
        " "
      )} ${doc.difficulty} ${doc.description}`.toLowerCase();

      queryTerms.forEach((term) => {
        if (fullText.includes(term)) score += 1;
        // Boost for direct name match
        if (doc.name.toLowerCase().includes(term)) score += 2;
        // Boost for target muscle match
        if (doc.target.some((t) => t.includes(term))) score += 2;
      });

      return { doc, score };
    });

    // Filter relevant results and sort by score
    const results = scoredDocs
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3) // Top 3 results
      .map((item) => item.doc);

    return results;
  }

  /**
   * Simulates LLM Generation
   * Constructs a natural language response template.
   */
  generateResponse(query, retrievedDocs) {
    if (retrievedDocs.length === 0) {
      return {
        text: "I couldn't find any specific exercises for that in my database. Try asking for 'cardio', 'legs', 'back pain', or 'strength'.",
        suggestions: [],
      };
    }

    const introVariations = [
      "Based on your request, here are the best exercises:",
      "I found these workouts that match your goal:",
      "Here is a generated plan for you:",
    ];
    const randomIntro =
      introVariations[Math.floor(Math.random() * introVariations.length)];

    return {
      text: randomIntro,
      suggestions: retrievedDocs,
    };
  }

  async processQuery(query) {
    // Simulate network delay for realism
    return new Promise((resolve) => {
      setTimeout(() => {
        const docs = this.retrieve(query);
        
        // DEMO: Generate the prompt so the user can inspect it in Console
        this.constructPrompt(query, docs);

        const response = this.generateResponse(query, docs);
        resolve(response);
      }, 800);
    });
  }

  /**
   * DEMO: Constructs a Real LLM Prompt
   * This shows how you would format the text if sending to OpenAI/Gemini.
   */
  constructPrompt(query, docs) {
    // 1. Format the context from retrieved docs
    const contextText = docs.map(d => `* ${d.name} (${d.difficulty}): ${d.description}`).join('\n');

    // 2. Build the System Prompt with "Safety Rails"
    const prompt = `
[SYSTEM INSTRUCTION]
You are an expert personal trainer AI. Use the supplied Context to answer the User's question.
If the answer is not in the context, politely decline.

[CONTEXT]
${contextText}

[USER QUESTION]
${query}
    `;
    
    console.log("--- GENERATED RAG PROMPT (Medium Level) ---");
    console.log(prompt);
    console.log("-------------------------------------------");
    return prompt;
  }
}

// Export global instance
window.ragEngine = new RagEngine();
