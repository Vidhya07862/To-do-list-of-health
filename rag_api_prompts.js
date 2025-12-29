/**
 * RAG Prompting Patterns
 * Use these templates when connecting your app to a real LLM (Gemini, OpenAI, etc).
 */

// ==========================================
// 1. SIMPLE (Basic concatenation)
// ==========================================
function constructSimplePrompt(userQuery, context) {
    return `
    Answer this question based on the context below:
    
    Context:
    ${context}
    
    Question: ${userQuery}
    `;
}

// ==========================================
// 2. MEDIUM (Structured with Delimiters)
// use this for production apps to prevent injection
// ==========================================
function constructMediumPrompt(userQuery, contextFiles) {
    // Join context efficiently
    const contextBlock = contextFiles.map(file => file.content).join("\n---\n");

    return `
    SYSTEM: 
    You are a helpful assistant. You must answer the user's question using ONLY the provided context.
    If the answer is not in the context, say "I don't know."

    CONTEXT:
    """
    ${contextBlock}
    """

    USER:
    ${userQuery}
    `;
}

// ==========================================
// 3. ADVANCED (Chain of Thought + Few Shot)
// use this for complex reasoning tasks
// ==========================================
function constructAdvancedPrompt(userQuery, retrievedChunks) {
    const formattedContext = retrievedChunks.map((chunk, i) => `[Citation ${i+1}] ${chunk.text}`).join("\n\n");

    return `
    You are an expert analyst. Follow these steps to answer the user:
    1. Analyze the User Query.
    2. Read through the [Context] block carefully.
    3. Extract relevant quotes that support your answer.
    4. Formulate a final answer citing the context numbers (e.g., [1]).

    [Context]
    ${formattedContext}

    [User Query]
    ${userQuery}

    [Reasoning]
    Let's think step by step.
    `;
}
