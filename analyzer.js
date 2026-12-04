const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const detectFallbackAlgorithm = (snippet) => {
    const lower = (snippet || "").toLowerCase();
    if (lower.includes("lowerbound") || lower.includes("lower_bound")) return "Binary Search (Lower Bound)";
    if (lower.includes("upperbound") || lower.includes("upper_bound")) return "Binary Search (Upper Bound)";
    if (lower.includes("binary") && (lower.includes("search") || lower.includes("mid"))) return "Binary Search";
    if (lower.includes("merge")) return "Merge Sort";
    if (lower.includes("heap")) return "Heap Sort";
    if (lower.includes("counting")) return "Counting Sort";
    if (lower.includes("radix")) return "Radix Sort";
    if (lower.includes("quickselect") || lower.includes("quick_select")) return "Quick Select";
    if (lower.includes("twosum") || lower.includes("two_pointers")) return "Two Pointers";
    if (lower.includes("sliding") || lower.includes("window")) return "Sliding Window";
    if (lower.includes("linearsort") || lower.includes("linear_sort") || (lower.includes("linear") && lower.includes("sort")) || lower.includes("exchange_sort") || lower.includes("exchangesort") ||
        ((lower.includes("arr[i] > arr[j]") || lower.includes("arr[j] < arr[i]")) && (lower.includes("j = i + 1") || lower.includes("j=i+1") || lower.includes("j = i+1")) && !lower.includes("min_idx"))) {
        return "Linear Sort";
    }
    if (lower.includes("bubble") || (lower.includes("arr[j]") && (lower.includes("arr[j+1]") || lower.includes("arr[j + 1]")))) {
        return "Bubble Sort";
    }
    if (lower.includes("selection") || (lower.includes("min_idx") || (lower.includes("min") && lower.includes("arr[")))) {
        return "Selection Sort";
    }
    if (lower.includes("insertion") || lower.includes("key")) {
        return "Insertion Sort";
    }
    if (lower.includes("quick") || lower.includes("pivot")) {
        return "Quick Sort";
    }
    if (lower.includes("linearsearch") || lower.includes("linear_search") || (lower.includes("linear") && lower.includes("search")) || lower.includes("search(") || lower.includes("search (") || lower.includes("arr[i] ==") || lower.includes("arr[i] ===") || (lower.includes("search") && !lower.includes("mid") && !lower.includes("sort"))) {
        return "Linear Search";
    }
    return "Custom Algorithm";
};

const analyzeCodeWithAI = async (code, baseArray) => {
    const fallbackAlgo = detectFallbackAlgorithm(code);
    const isLinear = fallbackAlgo === "Linear Search";

    if (!process.env.GEMINI_API_KEY) {
        console.warn("⚠️ GEMINI_API_KEY is missing. Returning local fallback analysis.");
        return {
            algorithm: fallbackAlgo,
            language: "JavaScript / C++",
            code_summary: `${fallbackAlgo} execution trace`,
            has_syntax_errors: false,
            error_details: "",
            corrected_code: code || "",
            complexity: isLinear
                ? { time: { best: "O(1)", average: "O(n)", worst: "O(n)" }, space: "O(1)" }
                : { time: { best: "O(n log n)", average: "O(n²)", worst: "O(n²)" }, space: "O(1)" },
            optimization_suggestion: isLinear
                ? "If the array is sorted, Binary Search can search in O(log n) time instead of O(n)."
                : "Configure your GEMINI_API_KEY in .env for advanced Gemini AI features.",
            explanation: `Execution tracking engaged for ${fallbackAlgo}.`,
            interview_steps: [`🧠 Core Logic: Tracing ${fallbackAlgo} execution steps visually.`],
            steps: []
        };
    }

    const prompt = `
    You are an expert Technical Interviewer and Computer Science Tutor. Analyze this code.
    1. Identify the core algorithm logic. Even if the code is just an incomplete snippet (e.g. missing variables or function wrappers), you MUST classify it if you recognize the pattern. Use EXACTLY one of these strings: "Linear Sort", "Bubble Sort", "Quick Sort", "Merge Sort", "Heap Sort", "Selection Sort", "Insertion Sort", "Counting Sort", "Radix Sort", "Quick Select", "Two Pointers", "Sliding Window", "Linear Search", "Binary Search". If it compares arr[i] and arr[j] (where j starts from i+1) and swaps directly when arr[i] > arr[j] without tracking min_idx, classify it as "Linear Sort", NOT "Selection Sort". If it is completely unrecognizable, output "Custom".
    2. Determine Time and Space Complexity.
    3. Identify the programming language used (e.g., C++, Java, Python, JavaScript).
    4. Generate a 3-4 step "Interview Breakdown" explaining the logic, time complexity reasoning, and space complexity reasoning to help a student prepare for a software engineering interview.
    5. Check the code for any syntax errors (like missing semicolons, unmatched brackets/parentheses, misspelled keywords, undeclared variables) or grammatical/structural mistakes. Set "has_syntax_errors" to true if any are found, otherwise false. If true, describe them briefly in "error_details", and provide the fully corrected code in "corrected_code". If false, set "error_details" to "" and "corrected_code" to the original code.
    6. Generate a "dry run" of the code tracing exactly how the input array changes step-by-step until the algorithm is completely finished. For sorting, simulate all passes until fully sorted.
    7. Generate a "code_summary" field: a single short sentence (max 10 words) that describes what the code does. Examples: "Linear Sort on an integer array", "Bubble Sort on an integer array", "Binary search for a target value".
    8. Generate an "optimization_suggestion" field: If the worst-case time complexity is O(n^2) or worse (like O(n^3), O(2^n)), provide a helpful 2-3 sentence suggestion explaining how the algorithm could be optimized to a lower complexity. Mention the specific alternative algorithm or technique and its complexity. If the code already has optimal or near-optimal complexity (O(n log n) or better), set this field to an empty string "".

    Input Array: [${(baseArray || []).join(", ")}]

    Return a valid JSON object matching this schema exactly:
    {
        "algorithm": "Descriptive Name Here",
        "language": "Programming Language",
        "code_summary": "One-line summary of what the code does",
        "has_syntax_errors": false,
        "error_details": "Brief description of syntax errors found",
        "corrected_code": "The fully corrected source code string",
        "complexity": { "time": { "best": "O(n)", "average": "O(n log n)", "worst": "O(n^2)" }, "space": "O(1)" },
        "optimization_suggestion": "Suggestion text if complexity is high, or empty string if already optimal.",
        "explanation": "A short 1-sentence explanation.",
        "interview_steps": [
            "🧠 **Core Logic:** Explain how the algorithm fundamentally works.",
            "⏱️ **Time Complexity:** Mathematical time complexity breakdown.",
            "💾 **Space Complexity:** Auxiliary space usage."
        ],
        "steps": []
    }

    Code to analyze:
    ${code}
    `;

    const modelsToTry = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];
    let lastError = null;

    for (const modelName of modelsToTry) {
        try {
            const config = {
                responseMimeType: "application/json"
            };
            if (modelName.includes("2.5")) {
                config.thinkingConfig = { thinkingBudget: 0 };
            }
            const model = genAI.getGenerativeModel({
                model: modelName,
                generationConfig: config
            });
            const result = await model.generateContent(prompt);
            const text = result.response.text();
            return JSON.parse(text);
        } catch (error) {
            console.warn(`⚠️ Model ${modelName} call failed (${error.message}). Retrying fallback...`);
            lastError = error;
        }
    }

    console.error("🚨 ALL AI MODELS FAILED:", lastError ? lastError.message : "Unknown error");
    return {
        algorithm: fallbackAlgo,
        language: "C++ / Java / JS",
        code_summary: `${fallbackAlgo} on integer array`,
        has_syntax_errors: false,
        error_details: "",
        corrected_code: code || "",
        complexity: { time: { best: "O(n)", average: "O(n²)", worst: "O(n²)" }, space: "O(1)" },
        optimization_suggestion: "Consider using O(n log n) sorting like Quick Sort or Merge Sort for larger datasets.",
        explanation: `AI service temporarily unavailable. Engaged local execution engine for ${fallbackAlgo}.`,
        interview_steps: [
            `🧠 **Core Logic:** ${fallbackAlgo} repeatedly compares elements and swaps them if out of order.`,
            `⏱️ **Time Complexity:** Nested loops lead to O(n²) comparisons in average and worst cases.`,
            `💾 **Space Complexity:** In-place element comparisons require O(1) auxiliary space.`
        ],
        steps: []
    };
};

module.exports = { analyzeCodeWithAI };