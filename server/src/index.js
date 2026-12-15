const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const vm = require("vm"); // Node's built-in sandbox for executing custom code
const fs = require("fs");
const path = require("path");
// This points one level up to find analyzer.js
const { analyzeCodeWithAI } = require("../analyzer");

const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "..", "cover_page.html"));
});
app.use(express.static(path.join(__dirname, "..", "..")));

// --- ANIMATION STEP GENERATORS ---
const generateBubbleSortSteps = (initialArray) => {
  let steps = [];
  let arr = [...initialArray];
  let sortedIndices = [];
  for (let i = 0; i < arr.length; i++) {
    let swappedThisPass = false;
    for (let j = 0; j < arr.length - i - 1; j++) {
      steps.push({ array: [...arr], highlight: [j, j + 1], action: "compare", sorted: [...sortedIndices], explanation: `Checking ${arr[j]} and ${arr[j + 1]}` });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swappedThisPass = true;
        steps.push({ array: [...arr], highlight: [j, j + 1], action: "swap", sorted: [...sortedIndices], explanation: `Swapping elements` });
      }
    }
    sortedIndices.push(arr.length - 1 - i);
    steps.push({ array: [...arr], highlight: [], action: "none", sorted: [...sortedIndices], explanation: `${arr[arr.length - 1 - i]} has bubbled to its final position.` });
    if (!swappedThisPass) {
      for (let k = 0; k < arr.length - i - 1; k++) sortedIndices.push(k);
      break;
    }
  }
  steps.push({ array: [...arr], highlight: [], action: "none", sorted: arr.map((_, i) => i), explanation: "Array is fully sorted! Execution complete." });
  return steps;
};

const generateSelectionSortSteps = (initialArray) => {
  let steps = [];
  let arr = [...initialArray];
  let sortedIndices = [];
  for (let i = 0; i < arr.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j++) {
      steps.push({ array: [...arr], highlight: [minIdx, j], action: "compare", sorted: [...sortedIndices], explanation: `Comparing ${arr[j]} with current min ${arr[minIdx]}` });
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        steps.push({ array: [...arr], highlight: [minIdx], action: "compare", sorted: [...sortedIndices], explanation: `New minimum found: ${arr[minIdx]}` });
      }
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      steps.push({ array: [...arr], highlight: [i, minIdx], action: "swap", sorted: [...sortedIndices], explanation: `Swapping minimum ${arr[i]} into position` });
    }
    sortedIndices.push(i);
  }
  sortedIndices.push(arr.length - 1);
  steps.push({ array: [...arr], highlight: [], action: "none", sorted: sortedIndices, explanation: "Array is fully sorted!" });
  return steps;
};

const generateInsertionSortSteps = (initialArray) => {
  let steps = [];
  let arr = [...initialArray];
  let sortedIndices = [0];
  for (let i = 1; i < arr.length; i++) {
    let key = arr[i];
    let j = i - 1;
    steps.push({ array: [...arr], highlight: [i], action: "compare", sorted: [...sortedIndices], explanation: `Selecting ${key} to insert` });
    while (j >= 0 && arr[j] > key) {
      steps.push({ array: [...arr], highlight: [j, j + 1], action: "compare", sorted: [...sortedIndices], explanation: `Checking ${arr[j]} > ${key}` });
      arr[j + 1] = arr[j];
      steps.push({ array: [...arr], highlight: [j, j + 1], action: "swap", sorted: [...sortedIndices], explanation: `Moving ${arr[j]} right` });
      j = j - 1;
    }
    arr[j + 1] = key;
    sortedIndices.push(i);
    steps.push({ array: [...arr], highlight: [j + 1], action: "swap", sorted: [...sortedIndices], explanation: `Inserted ${key} at position ${j + 1}` });
  }
  steps.push({ array: [...arr], highlight: [], action: "none", sorted: sortedIndices, explanation: "Array is fully sorted!" });
  return steps;
};

const generateQuickSortSteps = (initialArray) => {
  let steps = [];
  let arr = [...initialArray];
  let sortedIndices = [];

  const partition = (low, high) => {
    let pivot = arr[high];
    steps.push({ array: [...arr], highlight: [high], action: "compare", sorted: [...sortedIndices], explanation: `Pivot chosen as ${pivot}` });
    let i = (low - 1);
    for (let j = low; j <= high - 1; j++) {
      steps.push({ array: [...arr], highlight: [high, j], action: "compare", sorted: [...sortedIndices], explanation: `Comparing ${arr[j]} with pivot ${pivot}` });
      if (arr[j] < pivot) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        steps.push({ array: [...arr], highlight: [i, j], action: "swap", sorted: [...sortedIndices], explanation: `Swapping ${arr[i]} and ${arr[j]}` });
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    steps.push({ array: [...arr], highlight: [i + 1, high], action: "swap", sorted: [...sortedIndices], explanation: `Placing pivot ${pivot} in correct position` });
    sortedIndices.push(i + 1);
    return (i + 1);
  };

  const quickSortHelper = (low, high) => {
    if (low <= high) {
      let pi = partition(low, high);
      quickSortHelper(low, pi - 1);
      quickSortHelper(pi + 1, high);
    }
  };

  quickSortHelper(0, arr.length - 1);

  const finalSorted = arr.map((_, i) => i);
  steps.push({ array: [...arr], highlight: [], action: "none", sorted: finalSorted, explanation: "Array is fully sorted!" });
  return steps;
};

const generateMergeSortSteps = (initialArray) => {
  let steps = [];
  let arr = [...initialArray];
  let n = arr.length;
  let aux = Array(n).fill(null);

  function merge(low, mid, high, level) {
    let leftArr = arr.slice(low, mid + 1);
    let rightArr = arr.slice(mid + 1, high + 1);
    
    steps.push({
      array: [...arr], auxArray: [...aux], range: [low, high],
      pointers: { [low]: 'L', [mid]: 'Mid', [high]: 'R' },
      mergeLevels: { level, subLeft: [low, mid], subRight: [mid + 1, high] },
      highlight: [low, mid, high], action: 'compare',
      explanation: `Splitting & Merging range [${low}..${high}] at mid=${mid}.`
    });

    let i = 0, j = 0, k = low;
    while (i < leftArr.length && j < rightArr.length) {
      if (leftArr[i] <= rightArr[j]) {
        aux[k] = leftArr[i]; i++;
      } else {
        aux[k] = rightArr[j]; j++;
      }
      steps.push({
        array: [...arr], auxArray: [...aux], range: [low, high],
        pointers: { [k]: 'k' }, highlight: [k], action: 'swap',
        explanation: `Placing element into aux array index ${k}`
      });
      k++;
    }

    while (i < leftArr.length) { aux[k] = leftArr[i]; i++; k++; }
    while (j < rightArr.length) { aux[k] = rightArr[j]; j++; k++; }

    for (let idx = low; idx <= high; idx++) {
      arr[idx] = aux[idx];
      steps.push({
        array: [...arr], auxArray: [...aux], range: [low, high],
        pointers: { [idx]: 'copy' }, highlight: [idx], action: 'swap',
        explanation: `Copying merged element ${arr[idx]} back to main array index ${idx}`
      });
    }
  }

  function mergeSortHelper(low, high, level) {
    if (low < high) {
      let mid = Math.floor((low + high) / 2);
      mergeSortHelper(low, mid, level + 1);
      mergeSortHelper(mid + 1, high, level + 1);
      merge(low, mid, high, level);
    }
  }

  mergeSortHelper(0, n - 1, 1);
  steps.push({ array: [...arr], auxArray: [...aux], range: [0, n - 1], sorted: arr.map((_, i) => i), action: 'none', explanation: 'Merge sort complete!' });
  return steps;
};

const generateHeapSortSteps = (initialArray) => {
  let steps = [];
  let arr = [...initialArray];
  let n = arr.length;
  let sortedIndices = [];

  function heapify(size, i) {
    let largest = i;
    let left = 2 * i + 1;
    let right = 2 * i + 2;

    if (left < size && arr[left] > arr[largest]) largest = left;
    if (right < size && arr[right] > arr[largest]) largest = right;

    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      steps.push({
        array: [...arr], heapTree: [...arr], heapSize: size, range: [0, size - 1],
        pointers: { [i]: 'root', [largest]: 'max' }, highlight: [i, largest],
        sorted: [...sortedIndices], action: 'swap',
        explanation: `Swapping arr[${i}] and arr[${largest}] to maintain Max-Heap property.`
      });
      heapify(size, largest);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);

  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    sortedIndices.push(i);
    steps.push({
      array: [...arr], heapTree: [...arr], heapSize: i, range: [0, i - 1],
      pointers: { [i]: 'sorted' }, sorted: [...sortedIndices], highlight: [0, i], action: 'swap',
      explanation: `Extracted max element ${arr[i]} to position ${i}.`
    });
    heapify(i, 0);
  }
  sortedIndices.push(0);
  steps.push({ array: [...arr], heapTree: [...arr], heapSize: 0, range: [0, n - 1], sorted: arr.map((_, idx) => idx), action: 'none', explanation: 'Heap sort complete!' });
  return steps;
};

const generateBinarySearchSteps = (initialArray, target, variant = 'standard') => {
  let steps = [];
  let arr = [...initialArray].sort((a, b) => a - b);
  let n = arr.length;
  let low = 0, high = variant === 'standard' ? n - 1 : n;
  let ans = -1;

  while (low <= (variant === 'standard' ? high : high - 1)) {
    let mid = Math.floor((low + (variant === 'standard' ? high : high - 1)) / 2);
    if (variant !== 'standard') mid = Math.floor((low + high) / 2);

    let pointers = { [low]: 'low', [mid]: 'mid' };
    if (high < n) pointers[high] = 'high';

    steps.push({
      array: [...arr], range: [low, Math.min(high, n - 1)], pointers: pointers, highlight: [mid], action: 'compare',
      explanation: `Binary Search (${variant}): Checking index ${mid} (${arr[mid]}). Range: [${low}..${Math.min(high, n - 1)}]`
    });

    if (variant === 'standard') {
      if (arr[mid] === target) {
        ans = mid;
        steps.push({ array: [...arr], range: [mid, mid], pointers: { [mid]: 'FOUND' }, sorted: [mid], highlight: [mid], action: 'none', explanation: `Target ${target} found at index ${mid}!` });
        break;
      } else if (arr[mid] < target) { low = mid + 1; }
      else { high = mid - 1; }
    } else if (variant === 'lower_bound') {
      if (arr[mid] >= target) { ans = mid; high = mid; }
      else { low = mid + 1; }
    } else if (variant === 'upper_bound') {
      if (arr[mid] > target) { ans = mid; high = mid; }
      else { low = mid + 1; }
    }
  }
  return steps;
};

const generateCountingSortSteps = (initialArray) => {
  let steps = [];
  let arr = [...initialArray];
  let n = arr.length;
  let maxVal = Math.max(...arr, 1);
  let count = Array(maxVal + 1).fill(0);
  let output = Array(n).fill(null);

  for (let i = 0; i < n; i++) {
    count[arr[i]]++;
    steps.push({ array: [...arr], countArray: [...count], outputArray: [...output], phase: 'count', pointers: { [i]: 'i' }, highlight: [i], action: 'compare', explanation: `Incrementing count of arr[${i}] = ${arr[i]}` });
  }
  for (let i = 1; i <= maxVal; i++) count[i] += count[i - 1];
  for (let i = n - 1; i >= 0; i--) {
    let pos = count[arr[i]] - 1;
    output[pos] = arr[i];
    count[arr[i]]--;
    steps.push({ array: [...arr], countArray: [...count], outputArray: [...output], phase: 'output', pointers: { [i]: 'curr', [pos]: 'out' }, highlight: [i], action: 'swap', explanation: `Placed arr[${i}] (${arr[i]}) at output[${pos}]` });
  }
  for (let i = 0; i < n; i++) arr[i] = output[i];
  steps.push({ array: [...arr], countArray: [...count], outputArray: [...output], phase: 'done', sorted: arr.map((_, i) => i), action: 'none', explanation: 'Counting sort finished!' });
  return steps;
};

const generateRadixSortSteps = (initialArray) => {
  let steps = [];
  let arr = [...initialArray];
  let n = arr.length;
  let maxVal = Math.max(...arr, 1);

  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    let buckets = Array.from({ length: 10 }, () => []);
    for (let i = 0; i < n; i++) {
      let digit = Math.floor(arr[i] / exp) % 10;
      buckets[digit].push(arr[i]);
      steps.push({ array: [...arr], buckets: JSON.parse(JSON.stringify(buckets)), digitExp: exp, pointers: { [i]: `d:${digit}` }, highlight: [i], action: 'compare', explanation: `Digit at ${exp}s place is ${digit}. Added to Bucket [${digit}]` });
    }
    let idx = 0;
    for (let b = 0; b < 10; b++) {
      while (buckets[b].length > 0) {
        arr[idx] = buckets[b].shift();
        steps.push({ array: [...arr], buckets: JSON.parse(JSON.stringify(buckets)), digitExp: exp, pointers: { [idx]: `from B[${b}]` }, highlight: [idx], action: 'swap', explanation: `Collected from Bucket [${b}] to index ${idx}` });
        idx++;
      }
    }
  }
  steps.push({ array: [...arr], buckets: Array.from({ length: 10 }, () => []), digitExp: 0, sorted: arr.map((_, i) => i), action: 'none', explanation: 'Radix sort complete!' });
  return steps;
};

const generateQuickSelectSteps = (initialArray, k = 2) => {
  let steps = [];
  let arr = [...initialArray];
  let n = arr.length;
  let targetIdx = Math.max(0, Math.min(k - 1, n - 1));

  function quickSelectHelper(low, high) {
    if (low <= high) {
      let pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      let p = i + 1;

      steps.push({ array: [...arr], range: [low, high], k: k, pointers: { [p]: 'Pivot' }, highlight: [p], action: 'swap', explanation: `Pivot placed at index ${p}` });
      if (p === targetIdx) {
        steps.push({ array: [...arr], range: [p, p], k: k, pointers: { [p]: 'K-TH' }, sorted: [p], highlight: [p], action: 'none', explanation: `Found ${k}-th smallest element: ${arr[p]}` });
        return;
      } else if (p > targetIdx) {
        quickSelectHelper(low, p - 1);
      } else {
        quickSelectHelper(p + 1, high);
      }
    }
  }
  quickSelectHelper(0, n - 1);
  return steps;
};

const generateTwoPointersSteps = (initialArray, target = 35) => {
  let steps = [];
  let arr = [...initialArray].sort((a, b) => a - b);
  let n = arr.length;
  let left = 0, right = n - 1;

  while (left < right) {
    let sum = arr[left] + arr[right];
    steps.push({ array: [...arr], range: [left, right], pointers: { [left]: 'L', [right]: 'R' }, highlight: [left, right], action: 'compare', explanation: `Checking sum arr[${left}] + arr[${right}] = ${sum}` });
    if (sum === target) {
      steps.push({ array: [...arr], range: [left, right], pointers: { [left]: 'MATCH', [right]: 'MATCH' }, sorted: [left, right], action: 'none', explanation: `Found target pair sum ${target}!` });
      break;
    } else if (sum < target) left++;
    else right--;
  }
  return steps;
};

const generateSlidingWindowSteps = (initialArray, windowSize = 3) => {
  let steps = [];
  let arr = [...initialArray];
  let n = arr.length;
  let k = Math.min(windowSize, n);
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += arr[i];
  let maxSum = windowSum;

  steps.push({ array: [...arr], window: [0, k - 1], windowSum, maxSum, pointers: { 0: 'Start', [k - 1]: 'End' }, highlight: Array.from({ length: k }, (_, i) => i), action: 'compare', explanation: `Window [0..${k-1}] sum = ${windowSum}` });
  for (let i = k; i < n; i++) {
    windowSum += arr[i] - arr[i - k];
    maxSum = Math.max(maxSum, windowSum);
    steps.push({ array: [...arr], window: [i - k + 1, i], windowSum, maxSum, pointers: { [i - k + 1]: 'Start', [i]: 'End' }, highlight: Array.from({ length: k }, (_, idx) => i - k + 1 + idx), action: 'swap', explanation: `Slid window to [${i-k+1}..${i}]. Sum = ${windowSum}` });
  }
  return steps;
};

const generateLinearSearchSteps = (initialArray, target, code = "") => {
  let steps = [];
  let arr = [...initialArray];
  let searchTarget = target !== undefined && target !== null && !isNaN(target)
    ? target
    : (arr.length > 2 ? arr[Math.floor(arr.length / 2)] : arr[0]);

  const codeLines = (code || "").split('\n');
  let compareLine = codeLines.findIndex(l => l.includes('==') || l.includes('===') || l.toLowerCase().includes('search'));
  if (compareLine === -1) compareLine = codeLines.findIndex(l => l.includes('for') || l.includes('while'));
  let foundLine = codeLines.findIndex(l => l.toLowerCase().includes('return i') || l.toLowerCase().includes('return true') || (l.toLowerCase().includes('return') && !l.includes('-1')));
  let notFoundLine = codeLines.findIndex(l => l.includes('-1') || l.toLowerCase().includes('return false'));

  steps.push({
    array: [...arr],
    highlight: [],
    action: "none",
    line: compareLine >= 0 ? compareLine : undefined,
    sorted: [],
    pointers: {},
    explanation: `Starting Linear Search on array. Target value = ${searchTarget}`
  });

  let foundIdx = -1;
  for (let i = 0; i < arr.length; i++) {
    let isMatch = (arr[i] === searchTarget);
    steps.push({
      array: [...arr],
      highlight: [i],
      action: isMatch ? "swap" : "compare",
      line: (isMatch ? foundLine : compareLine) >= 0 ? (isMatch ? foundLine : compareLine) : undefined,
      sorted: isMatch ? [i] : [],
      pointers: { [i]: isMatch ? 'FOUND' : 'i' },
      explanation: isMatch
        ? `arr[${i}] (${arr[i]}) matches target ${searchTarget}! Found at index ${i}.`
        : `Checking arr[${i}] (${arr[i]}). Does not match target ${searchTarget}.`
    });
    if (isMatch) {
      foundIdx = i;
      break;
    }
  }

  if (foundIdx !== -1) {
    steps.push({
      array: [...arr],
      highlight: [foundIdx],
      action: "none",
      line: foundLine >= 0 ? foundLine : undefined,
      sorted: [foundIdx],
      pointers: { [foundIdx]: 'FOUND' },
      explanation: `Linear Search complete: Element ${searchTarget} found at index ${foundIdx}!`
    });
  } else {
    steps.push({
      array: [...arr],
      highlight: [],
      action: "none",
      line: notFoundLine >= 0 ? notFoundLine : undefined,
      sorted: [],
      pointers: {},
      explanation: `Linear Search complete: Element ${searchTarget} was not found in the array.`
    });
  }
  return steps;
};

const generateConstantTimeSteps = (initialArray) => {
  return [{ array: [...initialArray], highlight: [0], explanation: `Instantly accessing array[0] -> ${initialArray[0]}` }];
};

const executeDynamicCode = (code, initialArray) => {
  let steps = [];
  let sortedIndices = [];

  const trackerHandler = {
    get(target, prop) {
      if (typeof prop === 'symbol' || isNaN(Number(prop))) return Reflect.get(target, prop);
      steps.push({ array: [...target], highlight: [Number(prop)], action: "compare", sorted: [...sortedIndices], explanation: `Accessing element at index ${prop}...` });
      return Reflect.get(target, prop);
    },
    set(target, prop, value) {
      if (!isNaN(Number(prop))) {
        target[prop] = value;
        steps.push({ array: [...target], highlight: [Number(prop)], action: "swap", sorted: [...sortedIndices], explanation: `Updating index ${prop} to ${value}.` });
        return true;
      }
      return Reflect.set(target, prop, value);
    }
  };

  const proxyArray = new Proxy([...initialArray], trackerHandler);

  try {
    const sandbox = { arr: proxyArray, Math: Math, console: { log: () => { } } };
    vm.createContext(sandbox);

    const executionScript = `
      ${code}
      if (typeof myAlgorithm === "function") myAlgorithm(arr);
    `;

    vm.runInContext(executionScript, sandbox, { timeout: 1000 });
    steps.push({ array: [...proxyArray], highlight: [], action: "none", explanation: "Custom execution complete." });
    return steps;
  } catch (error) {
    console.error("Dynamic Execution Error:", error);
    return null;
  }
};

// --- API ROUTE ---
app.post("/api/analyze", async (req, res) => {
  const { code, array } = req.body;
  const baseArray = array || [30, 10, 45, 20, 15];

  try {
    const analysis = await analyzeCodeWithAI(code, baseArray);
    let steps = [];

    let aiAlgorithm = analysis.algorithm ? analysis.algorithm.toLowerCase() : "custom";
    const lowerCode = (code || "").toLowerCase();

    // Pattern fallback if AI returned "custom", "failed", or "algorithm" string
    if (aiAlgorithm.includes("failed") || aiAlgorithm.includes("custom") || aiAlgorithm.includes("runtime")) {
      if (lowerCode.includes("merge")) {
        aiAlgorithm = "merge sort"; analysis.algorithm = "Merge Sort";
      } else if (lowerCode.includes("heap")) {
        aiAlgorithm = "heap sort"; analysis.algorithm = "Heap Sort";
      } else if (lowerCode.includes("counting")) {
        aiAlgorithm = "counting sort"; analysis.algorithm = "Counting Sort";
      } else if (lowerCode.includes("radix")) {
        aiAlgorithm = "radix sort"; analysis.algorithm = "Radix Sort";
      } else if (lowerCode.includes("quickselect") || lowerCode.includes("quick_select")) {
        aiAlgorithm = "quick select"; analysis.algorithm = "Quick Select";
      } else if (lowerCode.includes("twosum") || lowerCode.includes("two_pointers")) {
        aiAlgorithm = "two pointers"; analysis.algorithm = "Two Pointers";
      } else if (lowerCode.includes("sliding") || lowerCode.includes("window")) {
        aiAlgorithm = "sliding window"; analysis.algorithm = "Sliding Window";
      } else if (lowerCode.includes("bubble")) {
        aiAlgorithm = "bubble sort"; analysis.algorithm = "Bubble Sort";
      } else if (lowerCode.includes("selection")) {
        aiAlgorithm = "selection sort"; analysis.algorithm = "Selection Sort";
      } else if (lowerCode.includes("insertion")) {
        aiAlgorithm = "insertion sort"; analysis.algorithm = "Insertion Sort";
      } else if (lowerCode.includes("quick")) {
        aiAlgorithm = "quick sort"; analysis.algorithm = "Quick Sort";
      } else if (lowerCode.includes("linear") || lowerCode.includes("search") || lowerCode.includes("find")) {
        aiAlgorithm = "linear search"; analysis.algorithm = "Linear Search";
      }
    }

    if (!analysis.code_summary || analysis.code_summary.includes("failed") || analysis.code_summary.includes("error") || analysis.code_summary.includes("API") || analysis.code_summary.includes("Offline")) {
      analysis.code_summary = `${analysis.algorithm || "Custom Algorithm"} on input array`;
    }

    const timeCompObj = analysis.complexity ? analysis.complexity.time : null;
    const timeComp = timeCompObj
      ? (typeof timeCompObj === 'string' ? timeCompObj.replace(/\s/g, "") : (timeCompObj.worst || "").replace(/\s/g, ""))
      : "";

    const extractTarget = (c, a) => {
      if (!c) return (a && a.length > 2 ? a[Math.floor(a.length / 2)] : (a && a.length > 0 ? a[0] : 20));
      const m = c.match(/(?:x|target|key|val|item|elem)\s*=\s*(-?\d+)/i);
      if (m && m[1]) return parseInt(m[1], 10);
      const fnM = c.match(/(?:search|find|contains)\s*\([^,]+(?:,[^,]+)*,\s*(-?\d+)\s*\)/i);
      if (fnM && fnM[1]) return parseInt(fnM[1], 10);
      return (a && a.length > 2 ? a[Math.floor(a.length / 2)] : (a && a.length > 0 ? a[0] : 20));
    };
    const searchTarget = extractTarget(code, baseArray);

    // PRIORITY ROUTING BASED ON ALGORITHM DETECTION
    if (aiAlgorithm.includes("merge")) {
      steps = generateMergeSortSteps(baseArray);
    } else if (aiAlgorithm.includes("heap")) {
      steps = generateHeapSortSteps(baseArray);
    } else if (aiAlgorithm.includes("counting")) {
      steps = generateCountingSortSteps(baseArray);
    } else if (aiAlgorithm.includes("radix")) {
      steps = generateRadixSortSteps(baseArray);
    } else if (aiAlgorithm.includes("quick select") || aiAlgorithm.includes("select")) {
      steps = generateQuickSelectSteps(baseArray, 2);
    } else if (aiAlgorithm.includes("two pointers") || aiAlgorithm.includes("pointer")) {
      steps = generateTwoPointersSteps(baseArray, 35);
    } else if (aiAlgorithm.includes("sliding window") || aiAlgorithm.includes("window")) {
      steps = generateSlidingWindowSteps(baseArray, 3);
    } else if (aiAlgorithm.includes("bubble")) {
      steps = generateBubbleSortSteps(baseArray);
    } else if (aiAlgorithm.includes("selection")) {
      steps = generateSelectionSortSteps(baseArray);
    } else if (aiAlgorithm.includes("insertion")) {
      steps = generateInsertionSortSteps(baseArray);
    } else if (aiAlgorithm.includes("quick")) {
      steps = generateQuickSortSteps(baseArray);
    } else if (aiAlgorithm.includes("lower bound")) {
      steps = generateBinarySearchSteps(baseArray, searchTarget, 'lower_bound');
    } else if (aiAlgorithm.includes("upper bound")) {
      steps = generateBinarySearchSteps(baseArray, searchTarget, 'upper_bound');
    } else if (aiAlgorithm.includes("binary search") || timeComp.includes("log")) {
      steps = generateBinarySearchSteps(baseArray, searchTarget, 'standard');
    } else if (aiAlgorithm.includes("linear search") || aiAlgorithm.includes("search")) {
      steps = generateLinearSearchSteps(baseArray, searchTarget, code);
    } else {
      steps = executeDynamicCode(code, baseArray);
      if (!steps || steps.length === 0) {
        steps = analysis.steps || [];
        if (steps.length === 0) {
          steps = generateBubbleSortSteps(baseArray);
        }
      }
    }

    const cLine = (code ? code.split('\n').findIndex(l => l.includes('>') || l.includes('<') || l.includes('==')) : -1);
    let sLine = (code ? code.split('\n').findIndex(l => l.includes('temp') || l.includes('swap') || (l.includes('=') && l.includes('['))) : -1);
    if (sLine === -1) sLine = (code ? code.split('\n').findIndex(l => l.includes('arr[')) : -1);

    steps = steps.map(s => {
      let lIdx = -1;
      if (s.action === "compare") lIdx = cLine;
      else if (s.action === "swap") lIdx = sLine;

      if (lIdx === -1 && code && s.explanation && s.explanation.toLowerCase().includes("found")) {
        lIdx = code.split('\n').findIndex(l => l.toLowerCase().includes('return'));
      }
      return { ...s, line: lIdx >= 0 ? lIdx : undefined };
    });

    const interviewSteps = analysis.interview_steps || [];
    res.json({ ...analysis, steps, interview_steps: interviewSteps });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Analysis failed" });
  }
});

// --- SAVE VISUALIZATION ENDPOINT ---
app.post("/api/save-visualization", async (req, res) => {
  const data = req.body;
  const logPath = path.join(__dirname, "..", "..", "correctvisualisation.json");

  const newEntry = {
    id: "viz_" + Date.now(),
    timestamp: new Date().toISOString(),
    page: data.page || "Unknown Page",
    filename: data.filename || "",
    algorithm: data.algorithm || "Custom",
    code: data.code || "",
    array: data.array || [],
    stepsCount: (data.steps || []).length,
    steps: data.steps || [],
    isCorrect: data.isCorrect !== undefined ? data.isCorrect : false,
    feedback: data.feedback || "Incorrect Visualisation"
  };

  try {
    let list = [];
    if (fs.existsSync(logPath)) {
      const fileContent = fs.readFileSync(logPath, "utf8");
      try {
        list = JSON.parse(fileContent);
        if (!Array.isArray(list)) list = [];
      } catch (e) {
        list = [];
      }
    }

    list.push(newEntry);
    fs.writeFileSync(logPath, JSON.stringify(list, null, 2), "utf8");
    res.json({ success: true, message: "Visualization data saved to correctvisualisation.json successfully." });
  } catch (err) {
    console.error("Failed to write to correctvisualisation.json:", err);
    res.status(500).json({ error: "Failed to write visualization to correctvisualisation.json." });
  }
});

// --- FEEDBACK LOGGING ENDPOINT ---
app.post("/api/feedback", async (req, res) => {
  const { code, array, correct } = req.body;
  const logPath = path.join(__dirname, "..", "..", "feedback_log.json");

  try {
    let logData = [];
    if (fs.existsSync(logPath)) {
      const fileContent = fs.readFileSync(logPath, "utf8");
      try {
        logData = JSON.parse(fileContent);
        if (!Array.isArray(logData)) logData = [];
      } catch (e) {
        logData = [];
      }
    }

    const newEntry = {
      timestamp: new Date().toISOString(),
      code: code || "",
      array: array || [],
      correct: correct !== undefined ? correct : false
    };

    logData.push(newEntry);

    fs.writeFileSync(logPath, JSON.stringify(logData, null, 2), "utf8");
    res.json({ success: true, message: "Feedback logged successfully." });
  } catch (err) {
    console.error("Failed to log feedback:", err);
    res.status(500).json({ error: "Failed to write feedback to log file." });
  }
});

// --- USER AUTHENTICATION & DSA WATCH PROGRESS ENDPOINTS ---
const USERS_DB_PATH = path.join(__dirname, "..", "..", "users.json");

function readUsersDB() {
  try {
    if (fs.existsSync(USERS_DB_PATH)) {
      const raw = fs.readFileSync(USERS_DB_PATH, "utf8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (e) {
    console.warn("Failed to read users.json:", e.message);
  }
  return [];
}

function writeUsersDB(users) {
  fs.writeFileSync(USERS_DB_PATH, JSON.stringify(users, null, 2), "utf8");
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = (stored || "").split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(derived, "hex"));
}

function sanitizeUser(user) {
  const watchedTopics = user.watchedTopics || {};
  const completedSubtopics = user.completedSubtopics || {};
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    watchedTopics,
    completedSubtopics,
    totalWatched: Object.values(watchedTopics).reduce((a, b) => a + (Number(b) || 0), 0),
    createdAt: user.createdAt
  };
}

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 4) {
    return res.status(400).json({ error: "Name, valid email, and password (4+ chars) are required." });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const users = readUsersDB();
  if (users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }
  const newUser = {
    id: "usr_" + Date.now(),
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(String(password)),
    watchedTopics: {},
    completedSubtopics: {},
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  writeUsersDB(users);
  res.json({ success: true, user: sanitizeUser(newUser) });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const identifier = String(email).trim().toLowerCase();
  const users = readUsersDB();
  const user = users.find((u) => u.email === identifier || u.name.toLowerCase() === identifier);
  if (!user || !verifyPassword(String(password), user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email/username or password." });
  }
  res.json({ success: true, user: sanitizeUser(user) });
});

app.post("/api/auth/progress", (req, res) => {
  const { userId, email, topic, subtopic } = req.body || {};
  if (!topic || (!userId && !email)) {
    return res.status(400).json({ error: "User identifier and topic are required." });
  }
  const users = readUsersDB();
  const idx = users.findIndex((u) => (userId && u.id === userId) || (email && u.email === String(email).trim().toLowerCase()));
  if (idx === -1) {
    return res.status(404).json({ error: "User not found." });
  }
  if (!users[idx].watchedTopics) users[idx].watchedTopics = {};
  if (!users[idx].completedSubtopics) users[idx].completedSubtopics = {};

  if (subtopic) {
    const list = Array.isArray(users[idx].completedSubtopics[topic]) ? users[idx].completedSubtopics[topic] : [];
    if (!list.includes(subtopic)) {
      list.push(subtopic);
    }
    users[idx].completedSubtopics[topic] = list;
    users[idx].watchedTopics[topic] = list.length;
  } else {
    users[idx].watchedTopics[topic] = (Number(users[idx].watchedTopics[topic]) || 0) + 1;
  }

  writeUsersDB(users);
  res.json({ success: true, user: sanitizeUser(users[idx]) });
});

if (require.main === module) {
  app.listen(5000, () =>
    console.log("🚀 LogicLens AI Server live at http://localhost:5000")
  );
}

module.exports = app;