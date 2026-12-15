/**
 * LogicLens User Authentication & DSA Visualisation Watch Progress Tracker
 * Tracks 1 point per unique sub-topic visualisation watched in each DSA category.
 * When all sub-topics in a category are completed, that DSA topic is marked Done!
 */
(function () {
    const USERS_KEY = "logiclens_users";
    const CURRENT_USER_KEY = "logiclens_current_user";
    const API_BASE = "http://localhost:5000/api/auth";

    const DSA_TOPICS = [
        {
            key: "Sort & Search",
            icon: "📊",
            color: "#00e5ff",
            subtopics: [
                { id: "bubble", label: "Bubble Sort" },
                { id: "insertion", label: "Insertion Sort" },
                { id: "selection", label: "Selection Sort" },
                { id: "quick", label: "Quick Sort" },
                { id: "merge", label: "Merge Sort" },
                { id: "heap", label: "Heap Sort" },
                { id: "binary", label: "Binary Search" },
                { id: "lower_bound", label: "Lower Bound" },
                { id: "upper_bound", label: "Upper Bound" },
                { id: "counting", label: "Counting Sort" },
                { id: "radix", label: "Radix Sort" },
                { id: "quick_select", label: "Quick Select" },
                { id: "two_pointers", label: "Two Pointers" },
                { id: "sliding_window", label: "Sliding Window" }
            ]
        },
        {
            key: "Stack",
            icon: "📚",
            color: "#7b61ff",
            subtopics: [
                { id: "array", label: "Array Stack" },
                { id: "linked", label: "Linked-List" },
                { id: "parentheses", label: "Parentheses" },
                { id: "shunting", label: "Shunting Yard" },
                { id: "postfix", label: "Postfix Eval" },
                { id: "nge", label: "Next Greater" },
                { id: "minstack", label: "Min Stack" }
            ]
        },
        {
            key: "Queue",
            icon: "🚶",
            color: "#38bdf8",
            subtopics: [
                { id: "simple", label: "Simple Queue" },
                { id: "circular", label: "Circular Queue" },
                { id: "deque", label: "Deque" },
                { id: "priority", label: "Priority Queue" },
                { id: "slidingmax", label: "Sliding Win Max" },
                { id: "queue2stacks", label: "Queue via 2 Stacks" },
                { id: "lru", label: "LRU Cache" }
            ]
        },
        {
            key: "Trees",
            icon: "🌳",
            color: "#22c55e",
            subtopics: [
                { id: "bst", label: "BST" },
                { id: "avl", label: "AVL" },
                { id: "traversals", label: "Traversals" },
                { id: "heap", label: "Heap" },
                { id: "trie", label: "Trie" },
                { id: "lca", label: "LCA" },
                { id: "unionfind", label: "Union-Find" },
                { id: "segmenttree", label: "Segment" },
                { id: "fenwick", label: "Fenwick" },
                { id: "rbtree", label: "Red-Black" },
                { id: "btree", label: "B-Tree" }
            ]
        },
        {
            key: "Graphs",
            icon: "🕸️",
            color: "#f59e0b",
            subtopics: [
                { id: "bfsdfs", label: "BFS & DFS" },
                { id: "dijkstra", label: "Dijkstra" },
                { id: "astar", label: "A* Grid" },
                { id: "toposort", label: "Topo Sort" },
                { id: "cycledetect", label: "Cycle Detect" },
                { id: "kruskal", label: "Kruskal MST" },
                { id: "prim", label: "Prim MST" },
                { id: "bellman", label: "Bellman-Ford" },
                { id: "floyd", label: "Floyd-Warshall" },
                { id: "tarjan", label: "Tarjan SCC" }
            ]
        },
        {
            key: "Strings",
            icon: "🔤",
            color: "#ec4899",
            subtopics: [
                { id: "naive", label: "Naive" },
                { id: "kmp", label: "KMP" },
                { id: "rabin", label: "Rabin-Karp" },
                { id: "zalg", label: "Z-Algorithm" },
                { id: "bm", label: "Boyer-Moore" },
                { id: "manacher", label: "Manacher" },
                { id: "ahocorasick", label: "Aho-Corasick" },
                { id: "suffix", label: "Suffix Array" },
                { id: "dp", label: "Edit Distance / LCS" }
            ]
        },
        {
            key: "Sentences",
            icon: "📝",
            color: "#14b8a6",
            subtopics: [
                { id: "substring", label: "Longest Substring" },
                { id: "anagram", label: "Anagrams" },
                { id: "wordfreq", label: "Word Frequency" },
                { id: "lcp", label: "Longest Common Prefix" },
                { id: "reversewords", label: "Reverse Words" },
                { id: "longestpal", label: "Longest Palindrome" },
                { id: "cipher", label: "Caesar / RLE" }
            ]
        },
        {
            key: "Dynamic Programming",
            icon: "🧩",
            color: "#8b5cf6",
            subtopics: [
                { id: "coinchange", label: "Coin Change" },
                { id: "knapsack", label: "0/1 Knapsack" },
                { id: "lis", label: "LIS" },
                { id: "mcm", label: "Matrix Chain" },
                { id: "hanoi", label: "Tower of Hanoi" }
            ]
        },
        {
            key: "Backtracking",
            icon: "♟️",
            color: "#ef4444",
            subtopics: [
                { id: "subsets", label: "Subsets / Perms" },
                { id: "ratmaze", label: "Rat in a Maze" },
                { id: "nqueens", label: "N-Queens" },
                { id: "sudoku", label: "Sudoku Solver" }
            ]
        },
        {
            key: "Custom Code",
            icon: "⚡",
            color: "#06b6d4",
            subtopics: null
        }
    ];

    let activeIndexDemo = "bubble";

    function getLocalUsers() {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveLocalUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function getCurrentUser() {
        try {
            const raw = localStorage.getItem(CURRENT_USER_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function setCurrentUser(user) {
        if (user) {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        } else {
            localStorage.removeItem(CURRENT_USER_KEY);
        }
        renderAuthButton();
    }

    function getTopicCompletedCount(user, topicObj) {
        if (!user) return 0;
        const completedMap = user.completedSubtopics || {};
        const watchedMap = user.watchedTopics || {};
        if (topicObj.subtopics && Array.isArray(completedMap[topicObj.key])) {
            return completedMap[topicObj.key].length;
        }
        return Number(watchedMap[topicObj.key]) || 0;
    }

    function getTotalWatched(user) {
        if (!user) return 0;
        return DSA_TOPICS.reduce((sum, t) => sum + getTopicCompletedCount(user, t), 0);
    }

    function getTotalPossibleSubtopics() {
        return DSA_TOPICS.reduce((sum, t) => sum + (t.subtopics ? t.subtopics.length : 0), 0);
    }

    function hashLocalPassword(password) {
        let hash = 5381;
        for (let i = 0; i < password.length; i++) {
            hash = ((hash << 5) + hash) + password.charCodeAt(i);
        }
        return "lh_" + (hash >>> 0).toString(16);
    }

    async function tryApiPost(endpoint, payload) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1500);
        try {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
            clearTimeout(timer);
            const data = await res.json();
            return { ok: res.ok, status: res.status, data };
        } catch (err) {
            clearTimeout(timer);
            return null;
        }
    }

    async function registerUser(name, email, password) {
        const cleanName = String(name || "").trim();
        const cleanEmail = String(email || "").trim().toLowerCase();
        if (!cleanName || !cleanEmail || !cleanEmail.includes("@")) {
            return { error: "Please enter a valid name and email address." };
        }
        if (!password || password.length < 4) {
            return { error: "Password must be at least 4 characters long." };
        }

        const apiRes = await tryApiPost("/register", { name: cleanName, email: cleanEmail, password });
        if (apiRes) {
            if (!apiRes.ok) return { error: apiRes.data.error || "Registration failed." };
            const user = apiRes.data.user;
            syncUserToLocal(user, password);
            setCurrentUser(user);
            return { user };
        }

        const users = getLocalUsers();
        if (users.some(u => u.email === cleanEmail)) {
            return { error: "An account with this email already exists." };
        }
        const newUser = {
            id: "usr_" + Date.now(),
            name: cleanName,
            email: cleanEmail,
            passwordHash: hashLocalPassword(password),
            watchedTopics: {},
            completedSubtopics: {},
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        saveLocalUsers(users);

        const publicUser = {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            watchedTopics: newUser.watchedTopics,
            completedSubtopics: newUser.completedSubtopics,
            totalWatched: 0,
            createdAt: newUser.createdAt
        };
        setCurrentUser(publicUser);
        return { user: publicUser };
    }

    async function loginUser(identifier, password) {
        const cleanId = String(identifier || "").trim().toLowerCase();
        if (!cleanId || !password) {
            return { error: "Please enter your email/username and password." };
        }

        const apiRes = await tryApiPost("/login", { email: cleanId, password });
        if (apiRes) {
            if (!apiRes.ok) return { error: apiRes.data.error || "Invalid credentials." };
            const user = apiRes.data.user;
            syncUserToLocal(user, password);
            setCurrentUser(user);
            return { user };
        }

        const users = getLocalUsers();
        const found = users.find(u => u.email === cleanId || u.name.toLowerCase() === cleanId);
        if (!found || found.passwordHash !== hashLocalPassword(password)) {
            return { error: "Invalid email/username or password." };
        }
        const publicUser = {
            id: found.id,
            name: found.name,
            email: found.email,
            watchedTopics: found.watchedTopics || {},
            completedSubtopics: found.completedSubtopics || {},
            totalWatched: getTotalWatched(found),
            createdAt: found.createdAt
        };
        setCurrentUser(publicUser);
        return { user: publicUser };
    }

    function syncUserToLocal(user, rawPassword) {
        if (!user) return;
        const users = getLocalUsers();
        const idx = users.findIndex(u => u.email === user.email);
        const record = {
            id: user.id,
            name: user.name,
            email: user.email,
            passwordHash: rawPassword ? hashLocalPassword(rawPassword) : (idx >= 0 ? users[idx].passwordHash : ""),
            watchedTopics: user.watchedTopics || {},
            completedSubtopics: user.completedSubtopics || {},
            createdAt: user.createdAt || new Date().toISOString()
        };
        if (idx >= 0) users[idx] = record;
        else users.push(record);
        saveLocalUsers(users);
    }

    async function recordTopicWatch(topic, subtopic = null) {
        const user = getCurrentUser();
        if (!user || !topic) return;

        if (!user.watchedTopics) user.watchedTopics = {};
        if (!user.completedSubtopics) user.completedSubtopics = {};

        const topicObj = DSA_TOPICS.find(t => t.key === topic);
        let isNewCompletion = true;

        if (subtopic && topicObj && topicObj.subtopics) {
            const list = Array.isArray(user.completedSubtopics[topic]) ? user.completedSubtopics[topic] : [];
            if (list.includes(subtopic)) {
                isNewCompletion = false;
            } else {
                list.push(subtopic);
                user.completedSubtopics[topic] = list;
                user.watchedTopics[topic] = list.length;
            }
        } else {
            user.watchedTopics[topic] = (Number(user.watchedTopics[topic]) || 0) + 1;
        }

        if (!isNewCompletion) return;

        user.totalWatched = getTotalWatched(user);
        setCurrentUser(user);

        const users = getLocalUsers();
        const idx = users.findIndex(u => u.email === user.email || u.id === user.id);
        if (idx >= 0) {
            users[idx].watchedTopics = { ...user.watchedTopics };
            users[idx].completedSubtopics = { ...user.completedSubtopics };
            saveLocalUsers(users);
        }

        tryApiPost("/progress", { userId: user.id, email: user.email, topic, subtopic });

        const subLabel = topicObj && topicObj.subtopics
            ? (topicObj.subtopics.find(s => s.id === subtopic)?.label || subtopic)
            : topic;
        const count = getTopicCompletedCount(user, topicObj || { key: topic });
        const totalInTopic = topicObj && topicObj.subtopics ? topicObj.subtopics.length : null;

        if (totalInTopic && count >= totalInTopic) {
            showAuthToast(
                `🏆 ${topic} Completed! (${count}/${totalInTopic})`,
                `All ${totalInTopic} visualisations watched!`
            );
        } else if (totalInTopic) {
            showAuthToast(
                `👁️ +1 Point: ${subLabel}`,
                `${topic}: ${count} / ${totalInTopic} visualisations watched`
            );
        } else {
            showAuthToast(
                `👁️ +1 ${topic} Visualisation Watched!`,
                `Total ${topic}: ${count} | Overall: ${user.totalWatched}`
            );
        }
    }

    window.trackDsaWatch = function (topicOverride, subtopicOverride) {
        const detected = detectCurrentPageTopicAndSubtopic();
        const topic = topicOverride || (detected && detected.topic);
        const subtopic = subtopicOverride || (detected && detected.subtopic);
        if (topic) recordTopicWatch(topic, subtopic);
    };

    function detectIndexSubtopic() {
        const code = (document.getElementById("codeInput")?.value || "").toLowerCase();
        if (code.includes("bubblesort")) return "bubble";
        if (code.includes("insertionsort")) return "insertion";
        if (code.includes("selectionsort")) return "selection";
        if (code.includes("quick_sort")) return "quick";
        if (code.includes("mergesort")) return "merge";
        if (code.includes("heapsort")) return "heap";
        if (code.includes("lowerbound")) return "lower_bound";
        if (code.includes("upperbound")) return "upper_bound";
        if (code.includes("binarysearch")) return "binary";
        if (code.includes("countingsort")) return "counting";
        if (code.includes("radixsort")) return "radix";
        if (code.includes("quickselect")) return "quick_select";
        if (code.includes("twosumsorted")) return "two_pointers";
        if (code.includes("maxsubarraysum")) return "sliding_window";
        return activeIndexDemo || "bubble";
    }

    function detectCurrentPageTopicAndSubtopic() {
        const file = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
        if (file === "index.html" || file === "") {
            return { topic: "Sort & Search", subtopic: detectIndexSubtopic() };
        }
        const activeTab = document.querySelector(".mode-tab.active");
        const tabId = activeTab ? activeTab.id.replace(/^(alg-tab-|tab-)/, "") : null;

        if (file === "stack.html") return { topic: "Stack", subtopic: tabId || "array" };
        if (file === "queue.html") return { topic: "Queue", subtopic: tabId || "simple" };
        if (file === "trees.html") return { topic: "Trees", subtopic: tabId || "bst" };
        if (file === "graphs.html") return { topic: "Graphs", subtopic: tabId || "bfsdfs" };
        if (file === "strings.html") return { topic: "Strings", subtopic: tabId || "naive" };
        if (file === "sentences.html") return { topic: "Sentences", subtopic: tabId || "substring" };
        if (file === "custom.html") return { topic: "Custom Code", subtopic: null };
        if (file === "dp.html") {
            const sub = tabId || "coinchange";
            const isBacktracking = ["subsets", "ratmaze", "nqueens", "sudoku"].includes(sub);
            return {
                topic: isBacktracking ? "Backtracking" : "Dynamic Programming",
                subtopic: sub
            };
        }
        return null;
    }

    function injectAuthStyles() {
        if (document.getElementById("logiclensAuthStyles")) return;
        const style = document.createElement("style");
        style.id = "logiclensAuthStyles";
        style.textContent = `
            .ll-auth-btn {
                display: inline-flex;
                align-items: center;
                gap: 7px;
                padding: 6px 13px;
                border-radius: 8px;
                border: 1px solid var(--border2, rgba(0, 229, 255, 0.25));
                background: rgba(12, 17, 32, 0.72);
                color: var(--text, #e2e8f0);
                font-family: var(--fb, 'DM Sans', sans-serif);
                font-size: 13px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
                white-space: nowrap;
            }
            body.light .ll-auth-btn {
                background: rgba(255, 255, 255, 0.9);
                color: #0d1b3e;
                border-color: rgba(13, 27, 62, 0.15);
            }
            .ll-auth-btn:hover {
                border-color: var(--glow, #00e5ff);
                box-shadow: 0 0 14px rgba(0, 229, 255, 0.22);
                transform: translateY(-1px);
            }
            .ll-auth-badge {
                background: linear-gradient(135deg, var(--glow, #00e5ff), var(--glow2, #7b61ff));
                color: #000;
                font-size: 11px;
                font-weight: 700;
                padding: 2px 7px;
                border-radius: 12px;
            }
            .ll-modal-overlay {
                position: fixed;
                inset: 0;
                background: rgba(5, 8, 18, 0.72);
                backdrop-filter: blur(8px);
                display: none;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                padding: 16px;
            }
            .ll-modal-overlay.active {
                display: flex;
            }
            .ll-modal-card {
                width: 100%;
                max-width: 460px;
                background: var(--surface, #0f172a);
                border: 1px solid var(--border2, rgba(0, 229, 255, 0.22));
                border-radius: 16px;
                padding: 24px;
                color: var(--text, #f8fafc);
                box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
                position: relative;
                max-height: 90vh;
                overflow-y: auto;
            }
            body.light .ll-modal-card {
                background: #ffffff;
                color: #0d1b3e;
                border-color: rgba(13, 27, 62, 0.14);
                box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18);
            }
            .ll-modal-card.wide {
                max-width: 660px;
            }
            .ll-modal-close {
                position: absolute;
                top: 14px;
                right: 16px;
                background: transparent;
                border: none;
                color: var(--text2, #94a3b8);
                font-size: 20px;
                cursor: pointer;
                line-height: 1;
            }
            .ll-modal-close:hover {
                color: var(--glow, #00e5ff);
            }
            .ll-auth-tabs {
                display: flex;
                gap: 8px;
                margin-bottom: 18px;
                background: rgba(148, 163, 184, 0.1);
                padding: 4px;
                border-radius: 10px;
            }
            .ll-auth-tab {
                flex: 1;
                padding: 8px 12px;
                border: none;
                border-radius: 8px;
                background: transparent;
                color: var(--text2, #94a3b8);
                font-weight: 600;
                font-size: 13px;
                cursor: pointer;
                transition: all 0.2s;
            }
            .ll-auth-tab.active {
                background: linear-gradient(135deg, var(--glow, #00e5ff), var(--glow2, #7b61ff));
                color: #000;
            }
            .ll-field {
                margin-bottom: 14px;
            }
            .ll-field label {
                display: block;
                font-size: 12px;
                font-weight: 600;
                color: var(--text2, #94a3b8);
                margin-bottom: 6px;
            }
            .ll-field input {
                width: 100%;
                box-sizing: border-box;
                padding: 10px 12px;
                border-radius: 8px;
                border: 1px solid var(--border, rgba(148, 163, 184, 0.25));
                background: rgba(15, 23, 42, 0.55);
                color: var(--text, #f8fafc);
                font-size: 13px;
                outline: none;
            }
            body.light .ll-field input {
                background: #f8fafc;
                color: #0d1b3e;
                border-color: #cbd5e1;
            }
            .ll-field input:focus {
                border-color: var(--glow, #00e5ff);
            }
            .ll-submit-btn {
                width: 100%;
                padding: 11px;
                border: none;
                border-radius: 10px;
                background: linear-gradient(135deg, var(--glow, #00e5ff), var(--glow2, #7b61ff));
                color: #000;
                font-weight: 700;
                font-size: 14px;
                cursor: pointer;
                margin-top: 4px;
                transition: transform 0.15s, box-shadow 0.15s;
            }
            .ll-submit-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 6px 20px rgba(0, 229, 255, 0.3);
            }
            .ll-auth-error {
                color: #ef4444;
                font-size: 12px;
                font-weight: 600;
                margin-bottom: 10px;
                min-height: 16px;
            }
            .ll-profile-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                margin-bottom: 18px;
                padding-bottom: 14px;
                border-bottom: 1px solid var(--border, rgba(148, 163, 184, 0.2));
            }
            .ll-stats-row {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 12px;
                margin-bottom: 18px;
            }
            .ll-stat-box {
                background: rgba(148, 163, 184, 0.08);
                border: 1px solid var(--border, rgba(148, 163, 184, 0.18));
                border-radius: 10px;
                padding: 12px 14px;
                text-align: center;
            }
            .ll-stat-val {
                font-family: var(--ff, 'Syne', sans-serif);
                font-size: 22px;
                font-weight: 800;
                color: var(--glow, #00e5ff);
            }
            .ll-stat-label {
                font-size: 11px;
                color: var(--text2, #94a3b8);
                margin-top: 2px;
            }
            .ll-topic-list {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-bottom: 18px;
            }
            @media (max-width: 580px) {
                .ll-topic-list {
                    grid-template-columns: 1fr;
                }
            }
            .ll-topic-item {
                background: rgba(148, 163, 184, 0.06);
                border: 1px solid var(--border, rgba(148, 163, 184, 0.16));
                border-radius: 10px;
                padding: 11px 12px;
            }
            .ll-topic-item.done {
                border-color: rgba(34, 197, 94, 0.55);
                background: rgba(34, 197, 94, 0.06);
            }
            .ll-topic-top {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 12.5px;
                font-weight: 600;
                margin-bottom: 7px;
            }
            .ll-topic-count {
                font-family: var(--fm, monospace);
                font-size: 11.5px;
                font-weight: 700;
                color: var(--glow, #00e5ff);
            }
            .ll-done-pill {
                background: rgba(34, 197, 94, 0.18);
                color: #22c55e;
                padding: 2px 7px;
                border-radius: 99px;
                font-size: 10.5px;
                font-weight: 700;
                margin-left: 6px;
            }
            .ll-topic-bar-bg {
                height: 6px;
                border-radius: 99px;
                background: rgba(148, 163, 184, 0.18);
                overflow: hidden;
            }
            .ll-topic-bar-fill {
                height: 100%;
                border-radius: 99px;
                transition: width 0.35s ease;
            }
            .ll-subchips {
                display: flex;
                flex-wrap: wrap;
                gap: 4px;
                margin-top: 8px;
            }
            .ll-subchip {
                font-size: 10px;
                padding: 2px 6px;
                border-radius: 6px;
                background: rgba(148, 163, 184, 0.12);
                color: var(--text2, #94a3b8);
            }
            .ll-subchip.watched {
                background: rgba(34, 197, 94, 0.16);
                color: #22c55e;
                font-weight: 600;
            }
            .ll-logout-btn {
                width: 100%;
                padding: 10px;
                border-radius: 10px;
                border: 1px solid rgba(239, 68, 68, 0.4);
                background: rgba(239, 68, 68, 0.1);
                color: #ef4444;
                font-weight: 700;
                font-size: 13px;
                cursor: pointer;
            }
            .ll-logout-btn:hover {
                background: rgba(239, 68, 68, 0.18);
            }
            .ll-toast {
                position: fixed;
                bottom: 22px;
                right: 22px;
                background: var(--surface, #0f172a);
                color: var(--text, #f8fafc);
                border: 1px solid var(--glow, #00e5ff);
                border-radius: 12px;
                padding: 12px 16px;
                box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
                z-index: 10000;
                opacity: 0;
                transform: translateY(12px);
                pointer-events: none;
                transition: all 0.25s ease;
                font-size: 12.5px;
            }
            body.light .ll-toast {
                background: #ffffff;
                color: #0d1b3e;
            }
            .ll-toast.show {
                opacity: 1;
                transform: translateY(0);
            }
        `;
        document.head.appendChild(style);
    }

    function showAuthToast(title, subtitle) {
        let toast = document.getElementById("logiclensAuthToast");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "logiclensAuthToast";
            toast.className = "ll-toast notranslate";
            document.body.appendChild(toast);
        }
        toast.innerHTML = `<div style="font-weight:700;margin-bottom:2px;">${title}</div><div style="opacity:0.8;font-size:11.5px;">${subtitle}</div>`;
        toast.classList.add("show");
        clearTimeout(toast._hideTimer);
        toast._hideTimer = setTimeout(() => toast.classList.remove("show"), 3200);
    }

    function renderAuthButton() {
        const navRight = document.querySelector("nav .nav-right") || document.querySelector("nav");
        if (!navRight) return;

        let btn = document.getElementById("logiclensAuthBtn");
        if (!btn) {
            btn = document.createElement("button");
            btn.id = "logiclensAuthBtn";
            btn.type = "button";
            btn.className = "ll-auth-btn notranslate";
            btn.setAttribute("translate", "no");

            const langWrapper = document.getElementById("logiclensLangWrapper");
            const themeToggle = navRight.querySelector(".switch") || navRight.querySelector("#themeToggle");
            if (langWrapper && langWrapper.parentNode === navRight) {
                navRight.insertBefore(btn, langWrapper);
            } else if (themeToggle && themeToggle.parentNode === navRight) {
                navRight.insertBefore(btn, themeToggle);
            } else {
                navRight.appendChild(btn);
            }
        }

        const user = getCurrentUser();
        if (user) {
            const total = getTotalWatched(user);
            btn.innerHTML = `<span>👤 ${escapeHtml(user.name)}</span><span class="ll-auth-badge">👁️ ${total}</span>`;
            btn.onclick = () => openProfileModal();
        } else {
            btn.innerHTML = `<span>👤 Login / Sign Up</span>`;
            btn.onclick = () => openAuthModal("login");
        }
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function ensureModals() {
        if (!document.getElementById("logiclensAuthModal")) {
            const authModal = document.createElement("div");
            authModal.id = "logiclensAuthModal";
            authModal.className = "ll-modal-overlay";
            authModal.innerHTML = `
                <div class="ll-modal-card">
                    <button class="ll-modal-close" type="button" id="llCloseAuthModal">&times;</button>
                    <h3 style="font-family:var(--ff);font-size:20px;margin:0 0 14px;">LogicLens Account</h3>
                    <div class="ll-auth-tabs">
                        <button type="button" class="ll-auth-tab active" data-tab="login">Login</button>
                        <button type="button" class="ll-auth-tab" data-tab="register">Create Account</button>
                    </div>
                    <form id="llLoginForm">
                        <div class="ll-field">
                            <label>Email or Username</label>
                            <input type="text" id="llLoginId" placeholder="you@example.com or username" required />
                        </div>
                        <div class="ll-field">
                            <label>Password</label>
                            <input type="password" id="llLoginPass" placeholder="Enter your password" required />
                        </div>
                        <div class="ll-auth-error" id="llLoginError"></div>
                        <button type="submit" class="ll-submit-btn">Login to LogicLens</button>
                    </form>
                    <form id="llRegisterForm" style="display:none;">
                        <div class="ll-field">
                            <label>Full Name / Username</label>
                            <input type="text" id="llRegName" placeholder="e.g. Harish Jalani" required />
                        </div>
                        <div class="ll-field">
                            <label>Email Address</label>
                            <input type="email" id="llRegEmail" placeholder="you@example.com" required />
                        </div>
                        <div class="ll-field">
                            <label>Password</label>
                            <input type="password" id="llRegPass" placeholder="At least 4 characters" required />
                        </div>
                        <div class="ll-auth-error" id="llRegError"></div>
                        <button type="submit" class="ll-submit-btn">Create Account</button>
                    </form>
                </div>
            `;
            document.body.appendChild(authModal);

            authModal.addEventListener("click", (e) => {
                if (e.target === authModal) authModal.classList.remove("active");
            });
            document.getElementById("llCloseAuthModal").onclick = () => authModal.classList.remove("active");

            authModal.querySelectorAll(".ll-auth-tab").forEach(tab => {
                tab.addEventListener("click", () => switchAuthTab(tab.dataset.tab));
            });

            document.getElementById("llLoginForm").addEventListener("submit", async (e) => {
                e.preventDefault();
                const errEl = document.getElementById("llLoginError");
                errEl.textContent = "";
                const res = await loginUser(
                    document.getElementById("llLoginId").value,
                    document.getElementById("llLoginPass").value
                );
                if (res.error) {
                    errEl.textContent = res.error;
                } else {
                    authModal.classList.remove("active");
                    showAuthToast(`👋 Welcome back, ${res.user.name}!`, `Total visualisations watched: ${getTotalWatched(res.user)}`);
                }
            });

            document.getElementById("llRegisterForm").addEventListener("submit", async (e) => {
                e.preventDefault();
                const errEl = document.getElementById("llRegError");
                errEl.textContent = "";
                const res = await registerUser(
                    document.getElementById("llRegName").value,
                    document.getElementById("llRegEmail").value,
                    document.getElementById("llRegPass").value
                );
                if (res.error) {
                    errEl.textContent = res.error;
                } else {
                    authModal.classList.remove("active");
                    showAuthToast(`🎉 Account Created!`, `Welcome to LogicLens, ${res.user.name}!`);
                }
            });
        }

        if (!document.getElementById("logiclensProfileModal")) {
            const profModal = document.createElement("div");
            profModal.id = "logiclensProfileModal";
            profModal.className = "ll-modal-overlay";
            profModal.innerHTML = `
                <div class="ll-modal-card wide">
                    <button class="ll-modal-close" type="button" id="llCloseProfileModal">&times;</button>
                    <div id="llProfileContent"></div>
                </div>
            `;
            document.body.appendChild(profModal);

            profModal.addEventListener("click", (e) => {
                if (e.target === profModal) profModal.classList.remove("active");
            });
            document.getElementById("llCloseProfileModal").onclick = () => profModal.classList.remove("active");
        }
    }

    function switchAuthTab(tab) {
        const modal = document.getElementById("logiclensAuthModal");
        if (!modal) return;
        modal.querySelectorAll(".ll-auth-tab").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.tab === tab);
        });
        document.getElementById("llLoginForm").style.display = tab === "login" ? "block" : "none";
        document.getElementById("llRegisterForm").style.display = tab === "register" ? "block" : "none";
        document.getElementById("llLoginError").textContent = "";
        document.getElementById("llRegError").textContent = "";
    }

    function openAuthModal(tab = "login") {
        ensureModals();
        switchAuthTab(tab);
        document.getElementById("logiclensAuthModal").classList.add("active");
    }

    function openProfileModal() {
        ensureModals();
        const user = getCurrentUser();
        if (!user) return openAuthModal("login");

        const completedMap = user.completedSubtopics || {};
        const totalPoints = DSA_TOPICS.filter(t => t.subtopics).reduce((s, t) => s + getTopicCompletedCount(user, t), 0);
        const totalPossible = getTotalPossibleSubtopics();
        const completedCategories = DSA_TOPICS.filter(t => t.subtopics && getTopicCompletedCount(user, t) >= t.subtopics.length).length;
        const totalCategories = DSA_TOPICS.filter(t => t.subtopics).length;

        const topicsHtml = DSA_TOPICS.map(t => {
            const count = getTopicCompletedCount(user, t);
            const max = t.subtopics ? t.subtopics.length : null;
            const isDone = max !== null && count >= max;
            const pct = max !== null ? Math.round((count / max) * 100) : (count > 0 ? 100 : 0);
            const countText = max !== null ? `${count} / ${max}` : `${count} watched`;
            const doneBadge = isDone ? `<span class="ll-done-pill">✅ Done</span>` : "";

            let subchipsHtml = "";
            if (t.subtopics) {
                const doneSet = new Set(Array.isArray(completedMap[t.key]) ? completedMap[t.key] : []);
                subchipsHtml = `<div class="ll-subchips">` + t.subtopics.map(st => {
                    const watched = doneSet.has(st.id);
                    return `<span class="ll-subchip ${watched ? "watched" : ""}">${watched ? "✓ " : ""}${st.label}</span>`;
                }).join("") + `</div>`;
            }

            return `
                <div class="ll-topic-item ${isDone ? "done" : ""}">
                    <div class="ll-topic-top">
                        <span>${t.icon} ${t.key}${doneBadge}</span>
                        <span class="ll-topic-count">${countText}</span>
                    </div>
                    <div class="ll-topic-bar-bg">
                        <div class="ll-topic-bar-fill" style="width:${pct}%; background:${isDone ? "#22c55e" : t.color};"></div>
                    </div>
                    ${subchipsHtml}
                </div>
            `;
        }).join("");

        document.getElementById("llProfileContent").innerHTML = `
            <div class="ll-profile-header">
                <div>
                    <h3 style="font-family:var(--ff);font-size:20px;margin:0 0 4px;">👤 ${escapeHtml(user.name)}</h3>
                    <div style="font-size:12px;color:var(--text2,#94a3b8);">${escapeHtml(user.email)}</div>
                </div>
                <span class="ll-auth-badge" style="font-size:12px;padding:5px 12px;">👁️ ${totalPoints} / ${totalPossible} Points</span>
            </div>
            <div class="ll-stats-row">
                <div class="ll-stat-box">
                    <div class="ll-stat-val">${totalPoints} / ${totalPossible}</div>
                    <div class="ll-stat-label">Visualisations Watched (1 pt each)</div>
                </div>
                <div class="ll-stat-box">
                    <div class="ll-stat-val">${completedCategories} / ${totalCategories}</div>
                    <div class="ll-stat-label">DSA Categories Completed</div>
                </div>
            </div>
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--text2,#94a3b8);margin-bottom:10px;">
                Visualisations Watched by DSA Topic
            </div>
            <div class="ll-topic-list">${topicsHtml}</div>
            <button type="button" class="ll-logout-btn" id="llLogoutBtn">Logout</button>
        `;

        document.getElementById("llLogoutBtn").onclick = () => {
            setCurrentUser(null);
            document.getElementById("logiclensProfileModal").classList.remove("active");
            showAuthToast("Logged out", "Sign in anytime to resume tracking your DSA progress.");
        };

        document.getElementById("logiclensProfileModal").classList.add("active");
    }

    function attachWatchTracker() {
        const initial = detectCurrentPageTopicAndSubtopic();
        if (!initial) return;

        // Track clicks on index.html demo buttons
        document.addEventListener("click", (e) => {
            const sampleBtn = e.target.closest(".sample-btn");
            if (sampleBtn) {
                const onclickAttr = sampleBtn.getAttribute("onclick") || "";
                const m = onclickAttr.match(/loadDemo\(['"]([^'"]+)['"]\)/);
                if (m) activeIndexDemo = m[1];
            }
        });

        let countedThisRun = false;
        let lastMax = 0;

        setInterval(() => {
            const slider = document.querySelector('input[type="range"][id*="Slider"], input[type="range"][id*="slider"]');
            if (!slider) return;

            const maxVal = Number(slider.max) || 0;
            const curVal = Number(slider.value) || 0;

            if (maxVal !== lastMax) {
                lastMax = maxVal;
                countedThisRun = false;
            }

            if (maxVal > 0 && curVal < maxVal) {
                countedThisRun = false;
            }

            if (maxVal > 0 && curVal >= maxVal && !countedThisRun) {
                countedThisRun = true;
                const info = detectCurrentPageTopicAndSubtopic();
                if (info) recordTopicWatch(info.topic, info.subtopic);
            }
        }, 450);

        document.addEventListener("click", (e) => {
            const playBtn = e.target.closest(".btn-play");
            if (!playBtn) return;
            const slider = document.querySelector('input[type="range"][id*="Slider"], input[type="range"][id*="slider"]');
            const maxVal = slider ? (Number(slider.max) || 0) : 0;
            if (maxVal === 0 && !countedThisRun) {
                countedThisRun = true;
                const info = detectCurrentPageTopicAndSubtopic();
                if (info) recordTopicWatch(info.topic, info.subtopic);
                setTimeout(() => { countedThisRun = false; }, 2000);
            }
        });
    }

    function renderQuizNavLink() {
        const navRight = document.querySelector("nav .nav-right");
        if (!navRight) return;
        if (navRight.querySelector('a[href="quiz.html"]')) return;

        const quizLink = document.createElement("a");
        quizLink.href = "quiz.html";
        quizLink.textContent = "Quiz";
        quizLink.style.cssText = "color: var(--text2); text-decoration: none; font-size: 14px; font-weight: 500; transition: color 0.2s;";
        quizLink.onmouseover = () => { quizLink.style.color = "var(--glow)"; };
        quizLink.onmouseout = () => { quizLink.style.color = "var(--text2)"; };

        const anchorTarget = document.getElementById("logiclensAuthBtn")
            || document.getElementById("logiclensLangWrapper")
            || navRight.querySelector(".switch")
            || navRight.querySelector("#themeToggle");

        if (anchorTarget && anchorTarget.parentNode === navRight) {
            navRight.insertBefore(quizLink, anchorTarget);
        } else {
            navRight.appendChild(quizLink);
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        injectAuthStyles();
        renderAuthButton();
        renderQuizNavLink();
        attachWatchTracker();
    });
})();
