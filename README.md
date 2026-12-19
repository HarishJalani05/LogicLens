# 🔍 LogicLens — Interactive Code Dry-Run & DSA Visualizer

**LogicLens** is an interactive developer learning platform and dry-run emulator that translates **C++, Java, Python, and JavaScript** algorithms into live, step-by-step visualisations—complete with **Google Gemini AI analysis**, **syntax auto-correction**, **Big-O complexity estimation**, **interactive DSA sandboxes**, **user progress tracking**, and **multilingual support**.

---

## ✨ Key Features

### 1. ⚡ Custom Code AI Visualizer (`custom.html`)
- **Multi-Language Support**: Paste custom **C++, Java, Python, or JavaScript** code snippets and trace execution on custom input arrays.
- **Google Gemini AI Engine**: Uses `gemini-3.5-flash-lite` (with `gemini-2.5-flash` fallback) and a local deterministic fallback engine to identify algorithms (including **Linear Sort / Exchange Sort**, **Selection Sort**, **Linear Search**, **Trees**, **Graphs**, etc.).
- **LLM Syntax Auto-Correction**: Detects syntax errors and presents a side-by-side **Syntax Correction Suggestion** diff modal before visualizing.
- **Complexity & Optimization Suggestions**: Reports Best / Average / Worst Time & Space Complexity and suggests faster alternatives when complexity is $O(n^2)$ or worse.
- **Feedback Persistence**: Stores run confirmation (`Yes` / `No`) and **Incorrect Visualisation?** reports via `/api/feedback` and `/api/save-visualization` (backed by `feedback_log.json`, `correctvisualisation.json`, and `localStorage`).

### 2. 🎯 DSA Learning Hub (8 Interactive Modules)
Each module includes step-by-step animations, **Time & Space Complexity** tables, **Data Structures & Categories** navigation, and full **Timeline / Play / Pause / Forward / Backward / Slow / Normal / Fast** playback controls:
- **Sort & Search** (`index.html`) — 14 visualisations (Bubble, Insertion, Selection, Quick, Merge, Heap, Counting, Radix, Binary Search, Lower/Upper Bound, Quick Select, Two Pointers, Sliding Window)
- **Stack** (`stack.html`) — 7 visualisations (Array Stack, Linked-List, Parentheses, Shunting Yard, Postfix Eval, Next Greater, Min Stack)
- **Queue** (`queue.html`) — 7 visualisations (Simple, Circular, Deque, Priority Queue, Sliding Window Max, Queue via 2 Stacks, LRU Cache)
- **Trees** (`trees.html`) — 11 visualisations (BST, AVL, Traversals, Min/Max Heap, Trie, LCA, Union-Find, Segment Tree, Fenwick Tree, Red-Black Tree, B-Tree)
- **Graphs** (`graphs.html`) — 10 visualisations (BFS & DFS, Dijkstra, A* Grid, Topo Sort, Cycle Detect, Kruskal MST, Prim MST, Bellman-Ford, Floyd-Warshall, Tarjan SCC)
- **Strings** (`strings.html`) — 9 visualisations (Naive, KMP, Rabin-Karp, Z-Algorithm, Boyer-Moore, Manacher, Aho-Corasick, Suffix Array, Edit Distance / LCS)
- **Sentences** (`sentences.html`) — 7 visualisations (Longest Substring, Anagrams, Word Frequency, Longest Common Prefix, Reverse Words, Longest Palindrome, Caesar / RLE)
- **DP & Backtracking** (`dp.html`) — 9 visualisations (Coin Change, 0/1 Knapsack, LIS, Matrix Chain, Tower of Hanoi, Subsets / Perms, Rat in a Maze, N-Queens, Sudoku Solver)

### 3. 🧠 Interactive DSA Quiz (`quiz.html`)
- **31 curated questions** testing **Expected Output**, **Time & Space Complexity**, and **Dry-Run Traces**.
- **⭐ My Watched Topics** mode automatically prioritizes questions from DSA topics you have visualized, plus per-category and full-mix modes with instant explanations and answer review.

### 4. 👤 User Accounts & Progress Tracking (`auth.js`)
- **Sign Up & Login** modal available across every page (persisted via Node `/api/auth/*` + `users.json` locally, and `localStorage` on static/Vercel deployments).
- Awards **1 point per unique sub-topic visualisation watched** and marks categories **`✅ Done`** once all visualisations in that topic are completed.

### 5. 🎨 Visual Landing Page (`cover_page.html`) & Multilingual UI (`i18n.js`)
- **Live Algorithmic Graph Background** with cursor reactivity, BFS packet pulses, and click-to-ripple waves.
- **Live Hero Preview Stage** (Sort, BST Tree, Graph BFS) and **Interactive Big-O Growth Chart** with live Input Size `N` slider and expandable **Code & Math** cards.
- **Multilingual Translation** for **English**, **हिन्दी**, **मराठी**, and **ગુજરાતી** with locked native dropdown labels and clean Indic matra rendering.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (`logiclens.css`), Vanilla JavaScript (`auth.js`, `i18n.js`), SVG & HTML5 Canvas
- **Backend**: Node.js, Express (`server/src/index.js`), `@google/generative-ai` (`server/analyzer.js`)
- **Deployment**: Vercel Static + Serverless Functions (`vercel.json`, `api/feedback.js`, `api/save-visualization.js`)

---

## 🚀 Running Locally

1. **Static / Live Server**:
   Open `cover_page.html` directly in your browser or via VS Code Live Server.

2. **With Node.js Backend**:
   ```bash
   cd server
   npm install
   # Add GEMINI_API_KEY=your_key_here to server/.env
   npm start
   ```
   Then open `http://localhost:5000/`.
