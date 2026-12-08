// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab content: Code Builder challenges (tests: [[arguments], expected]), Memory Manager levels, Logic Dungeon rooms, Sprint planner scenarios.
// IDs are permanent. Add new items at the end of a topic with the next unused number; never reuse or change an ID.
const CODE=[
{"id":"code-sumTo","c":"py","kind":"Build","title":"Sum to n","fn":"sumTo","prompt":"Write sumTo(n) that returns 1 + 2 + … + n. Return 0 when n is 0 or less.","starter":"function sumTo(n) {\n  // your code here\n}","tests":[[[5],15],[[1],1],[[0],0],[[-3],0],[[100],5050]],"hint":"Use a for loop with a running total, or the formula n * (n + 1) / 2."},
{"id":"code-countItems","c":"cpp","kind":"Build","title":"Grocery item counts","fn":"countItems","prompt":"A grocery store logs every item sold. Write countItems(items) that returns an object mapping each item to how many times it appears. Names are case-sensitive.","starter":"function countItems(items) {\n  const counts = {};\n  // your code here\n  return counts;\n}","tests":[[[["apple","pear","apple"]],{"apple":2,"pear":1}],[[[]],{}],[[["Kale","kale","Kale"]],{"Kale":2,"kale":1}]],"hint":"Loop over items and do counts[item] = (counts[item] || 0) + 1. In C++ this would be a std::map<string, int>."},
{"id":"code-compoundBalance","c":"cpp","kind":"Build","title":"Savings with compound interest","fn":"compoundBalance","prompt":"Write compoundBalance(initial, monthly, ratePercent, years). Each month: add the monthly deposit, then multiply by (1 + ratePercent / 100 / 12). Return the final balance rounded to cents.","starter":"function compoundBalance(initial, monthly, ratePercent, years) {\n  let balance = initial;\n  // your code here\n  return Math.round(balance * 100) / 100;\n}","tests":[[[1000,100,5,1],2284.16],[[1000,0,5,10],1647.01],[[0,50,4,2],1251.3],[[500,25,0,1],800]],"hint":"Loop years * 12 times: balance = (balance + monthly) * (1 + ratePercent / 100 / 12);"},
{"id":"code-binarySearch","c":"dsa","kind":"Build","title":"Binary search","fn":"binarySearch","prompt":"Write binarySearch(sorted, target) that returns the index of target in the sorted array, or -1 if it is not there. Aim for O(log n).","starter":"function binarySearch(sorted, target) {\n  let lo = 0, hi = sorted.length - 1;\n  // your code here\n  return -1;\n}","tests":[[[[1,3,5,7,9,11],7],3],[[[1,3,5,7,9,11],1],0],[[[1,3,5,7,9,11],11],5],[[[1,3,5,7,9,11],4],-1],[[[],4],-1]],"hint":"While lo <= hi: mid = Math.floor((lo + hi) / 2). Compare sorted[mid] to target and move lo or hi."},
{"id":"code-factorial","c":"dsa","kind":"Build","title":"Recursive factorial","fn":"factorial","prompt":"Write factorial(n) using recursion. factorial(0) is 1.","starter":"function factorial(n) {\n  // base case first!\n}","tests":[[[0],1],[[1],1],[[5],120],[[10],3628800]],"hint":"Base case: if (n <= 1) return 1; otherwise return n * factorial(n - 1)."},
{"id":"code-bubbleSort","c":"dsa","kind":"Build","title":"Bubble sort","fn":"bubbleSort","prompt":"Write bubbleSort(arr) that returns a new array sorted from smallest to largest, using bubble sort (no built-in sort).","starter":"function bubbleSort(arr) {\n  const a = arr.slice();\n  // your code here\n  return a;\n}","tests":[[[[5,1,4,2,8]],[1,2,4,5,8]],[[[]],[]],[[[3,3,1]],[1,3,3]],[[[-2,10,0]],[-2,0,10]]],"hint":"Nested loops: swap neighbors when a[j] > a[j + 1]. Each pass bubbles the largest remaining value to the end."},
{"id":"code-canTake","c":"dsa","kind":"Build","title":"Course prerequisites","fn":"canTake","prompt":"For a university course planner, write canTake(course, completed, prereqs). prereqs maps a course to a list of required courses. Return true if every prerequisite is in completed. A course with no entry has no prerequisites.","starter":"function canTake(course, completed, prereqs) {\n  // your code here\n}","tests":[[["CSCI300",["CSCI200","MATH201"],{"CSCI300":["CSCI200","MATH201"]}],true],[["CSCI300",["CSCI200"],{"CSCI300":["CSCI200","MATH201"]}],false],[["CSCI100",[],{"CSCI300":["CSCI200"]}],true]],"hint":"const needed = prereqs[course] || []; return needed.every(p => completed.includes(p));"},
{"id":"code-hashIndex","c":"dsa","kind":"Build","title":"Simple hash function","fn":"hashIndex","prompt":"Write hashIndex(key, size): add up the character codes of key (use charCodeAt) and return the total modulo size.","starter":"function hashIndex(key, size) {\n  let sum = 0;\n  // your code here\n  return sum % size;\n}","tests":[[["abc",10],4],[["",7],0],[["Z",5],0],[["hello",13],12]],"hint":"for (const ch of key) sum += ch.charCodeAt(0);"},
{"id":"code-isPalindrome","c":"py","kind":"Build","title":"Palindrome checker","fn":"isPalindrome","prompt":"Write isPalindrome(text) that ignores case and anything that is not a letter or digit.","starter":"function isPalindrome(text) {\n  // your code here\n}","tests":[[["Racecar"],true],[["A man, a plan, a canal: Panama"],true],[["hello"],false],[[""],true]],"hint":"Clean with text.toLowerCase().replace(/[^a-z0-9]/g, \"\"), then compare it with its reverse."},
{"id":"code-median","c":"stats","kind":"Build","title":"Median","fn":"median","prompt":"Write median(nums). Do not change the input. For an even count, return the average of the two middle values.","starter":"function median(nums) {\n  const s = [...nums].sort((a, b) => a - b);\n  // your code here\n}","tests":[[[[3,9,1,7,5]],5],[[[4,1,3,2]],2.5],[[[10]],10]],"hint":"const mid = Math.floor(s.length / 2); odd length returns s[mid], even returns (s[mid - 1] + s[mid]) / 2."},
{"id":"code-stdDev","c":"stats","kind":"Build","title":"Standard deviation","fn":"stdDev","prompt":"Write stdDev(nums) that returns the population standard deviation, rounded to 2 decimal places.","starter":"function stdDev(nums) {\n  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;\n  // your code here\n}","tests":[[[[2,4,4,4,5,5,7,9]],2],[[[1,2,3,4]],1.12],[[[5,5,5]],0]],"hint":"Average the squared differences from the mean (the variance), take Math.sqrt, then Math.round(x * 100) / 100."},
{"id":"code-matMul2","c":"la","kind":"Build","title":"2×2 matrix multiply","fn":"matMul2","prompt":"Write matMul2(A, B) that multiplies two 2×2 matrices given as arrays of rows.","starter":"function matMul2(A, B) {\n  // return [[?, ?], [?, ?]]\n}","tests":[[[[[1,2],[3,4]],[[5,6],[7,8]]],[[19,22],[43,50]]],[[[[1,0],[0,1]],[[9,8],[7,6]]],[[9,8],[7,6]]]],"hint":"Entry [i][j] is the dot product of row i of A with column j of B: A[i][0] * B[0][j] + A[i][1] * B[1][j]."},
{"id":"code-implies","c":"math","kind":"Build","title":"Implication","fn":"implies","prompt":"Write implies(p, q) that returns the truth value of p → q.","starter":"function implies(p, q) {\n  // your code here\n}","tests":[[[true,true],true],[[true,false],false],[[false,true],true],[[false,false],true]],"hint":"p → q is only false when p is true and q is false. It is equivalent to !p || q."},
{"id":"code-isStrongPassword","c":"sec","kind":"Build","title":"Password strength rule","fn":"isStrongPassword","prompt":"Write isStrongPassword(pw): true only if it has at least 12 characters, an uppercase letter, a lowercase letter and a digit.","starter":"function isStrongPassword(pw) {\n  // your code here\n}","tests":[[["Sunflower2026"],true],[["short1A"],false],[["alllowercase123"],false],[["NoDigitsHereAtAll"],false]],"hint":"Check pw.length >= 12 and use regular expressions like /[A-Z]/.test(pw)."},
{"id":"code-escapeHtml","c":"sec","kind":"Build","title":"Escape HTML","fn":"escapeHtml","prompt":"Prevent XSS: write escapeHtml(text) that replaces & < > \" and ' with &amp; &lt; &gt; &quot; and &#39;.","starter":"function escapeHtml(text) {\n  // your code here\n}","tests":[[["<b>hi</b>"],"&lt;b&gt;hi&lt;/b&gt;"],[["Tom & Jerry"],"Tom &amp; Jerry"],[["\"quote\" 'single'"],"&quot;quote&quot; &#39;single&#39;"]],"hint":"Replace & first, or you will double-escape the others. A lookup object with text.replace(/[&<>\"']/g, ...) works well."},
{"id":"code-gradeLetter","c":"py","kind":"Translate","title":"Letter grades (from Python)","fn":"gradeLetter","from":"Python","source":"def grade_letter(score):\n    if score >= 90:\n        return \"A\"\n    elif score >= 80:\n        return \"B\"\n    elif score >= 70:\n        return \"C\"\n    else:\n        return \"F\"","prompt":"Translate this Python function into a JavaScript function named gradeLetter.","starter":"function gradeLetter(score) {\n  // your code here\n}","tests":[[[95],"A"],[[90],"A"],[[85],"B"],[[70],"C"],[[12],"F"]],"hint":"elif becomes else if, and blocks use braces instead of indentation."},
{"id":"code-countVowels","c":"cpp","kind":"Translate","title":"Count vowels (from C++)","fn":"countVowels","from":"C++","source":"int countVowels(const string& s) {\n  int count = 0;\n  for (char ch : s) {\n    char c = tolower(ch);\n    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u')\n      count++;\n  }\n  return count;\n}","prompt":"Translate this C++ function into a JavaScript function named countVowels.","starter":"function countVowels(s) {\n  // your code here\n}","tests":[[["Hello World"],3],[["AEIOU"],5],[["rhythm"],0],[[""],0]],"hint":"for (const ch of s) works like the range-based for; use ch.toLowerCase() and \"aeiou\".includes(c)."},
{"id":"code-maxValue","c":"java","kind":"Translate","title":"Largest value (from Java)","fn":"maxValue","from":"Java","source":"public static int maxValue(int[] nums) {\n  int max = nums[0];\n  for (int i = 1; i < nums.length; i++) {\n    if (nums[i] > max) max = nums[i];\n  }\n  return max;\n}","prompt":"Translate this Java method into a JavaScript function named maxValue.","starter":"function maxValue(nums) {\n  // your code here\n}","tests":[[[[3,9,2]],9],[[[-5,-2,-9]],-2],[[[7]],7]],"hint":"Drop the types (int, int[]) and use let instead of int."}
];
const MEMLV=[
{"id":"mem-alloc-free","name":"Allocate and free","size":16,"intro":"Tap a cell to choose where each new block starts. When the code says delete[], tap the block that variable owns.","ops":[["new","a",4],["new","b",6],["del","a"],["new","c",3],["del","b"],["del","c"]]},
{"id":"mem-leaks","name":"Memory leaks","size":24,"intro":"Watch what happens when a pointer is reassigned before its memory is freed.","ops":[["new","a",6],["new","b",4],["q","The next line reassigns b without calling delete[] b first. What happens to b's original 4 cells?",["They leak: still allocated, but nothing points to them anymore","They are freed automatically","They join b's new block","The program crashes right away"],"C++ has no garbage collector. Free memory before reassigning a pointer, or use std::vector or smart pointers so it is freed for you."],["renew","b",2],["del","a"],["new","c",5],["del","b"],["del","c"]]},
{"id":"mem-fragmentation","name":"Fragmentation","size":20,"intro":"The first five blocks are placed for you, back to back. Then free memory gets split into gaps.","ops":[["new","a",4,1],["new","b",4,1],["new","c",4,1],["new","d",4,1],["new","e",4,1],["del","b"],["del","d"],["q","8 cells are free, but the next allocation needs 6 cells in a row. What is the problem?",["Fragmentation: free memory is split into gaps too small to use","A memory leak","A dangling pointer","The stack is full"],"Freeing c will merge the two gaps with c's cells into one 12-cell space."],["del","c"],["new","f",6],["del","a"],["del","e"],["del","f"]]}
];
const ROOMS=[
{id:"room-01",t:"switch",v:["A","B"],x:"A ∧ B",f:(A,B)=>A&&B,tip:"∧ means AND: both sides must be true."},
{id:"room-02",t:"switch",v:["A","B"],x:"¬A ∧ B",f:(A,B)=>!A&&B,tip:"¬ means NOT: it flips true and false."},
{id:"room-03",t:"switch",v:["A","B"],x:"¬(A ∨ B)",f:(A,B)=>!(A||B),tip:"∨ means OR. For NOT (A OR B) to be true, the OR must be false."},
{id:"room-04",t:"truth",v:["A","B"],x:"A ⊕ B",f:(A,B)=>A!==B,tip:"⊕ is XOR: true when exactly one input is true."},
{id:"room-05",t:"equiv",x:"¬(A ∧ B)",o:["¬A ∨ ¬B","¬A ∧ ¬B","A ∨ B","A ∧ ¬B"],tip:"De Morgan's law: negating an AND gives an OR of the negations."},
{id:"room-06",t:"switch",v:["A","B","C"],x:"(A ∧ ¬B) ∧ (B ∨ C)",f:(A,B,C)=>A&&!B&&(B||C),tip:"B must be false for the first part, so C has to carry the second part."},
{id:"room-07",t:"truth",v:["A","B"],x:"A → B",f:(A,B)=>!A||B,tip:"An implication is only false when A is true and B is false."},
{id:"room-08",t:"equiv",x:"A → B",o:["¬B → ¬A","B → A","¬A → ¬B","A ∧ ¬B"],tip:"The contrapositive is equivalent. The converse (B → A) and inverse (¬A → ¬B) are not."},
{id:"room-09",t:"switch",v:["A","B","C"],x:"(A ⊕ B) ∧ ¬C ∧ (A → C)",f:(A,B,C)=>(A!==B)&&!C&&(!A||C),tip:"C must be false. Then A → C forces A to be false."},
{id:"room-10",t:"truth",v:["A","B"],x:"A ↔ B",f:(A,B)=>A===B,tip:"↔ is the biconditional: true when both sides match."},
{id:"room-11",t:"switch",v:["A","B","C"],x:"(A ∨ B) ∧ ¬(A ∧ B) ∧ (¬A ∨ C) ∧ (¬B ∨ ¬C)",f:(A,B,C)=>(A||B)&&!(A&&B)&&(!A||C)&&(!B||!C),tip:"Exactly one of A and B is true. Try each case and see what C must be.",boss:1}
];
const SPRINTS=[
{"name":"Driving school: online booking milestone","cap":40,"intro":"You have 40 hours before the online booking demo. Estimate each task, then choose which ones fit in the sprint.","tasks":[["Interview stakeholders and update the BRD",6,0.2,"Three stakeholders with different priorities"],["Design the reservation database tables",5,0.1,"Similar to work you have done before"],["Build the booking API",10,0.3,"First time using this framework"],["Build the booking screens",8,0.2,"Mockups are already approved"],["Integrate the payment service",6,0.6,"Depends on an outside vendor's test sandbox"],["Write JUnit tests for booking rules",5,0.2,"Many edge cases around cancellations"],["Fix bugs found in testing",4,0.5,"Unknown until testing starts"]]},
{"name":"LMS: gradebook feature","cap":30,"intro":"Your team has 30 hours to ship the instructor gradebook. Estimate and plan.","tasks":[["Write user stories and acceptance criteria",3,0.1,"Instructor already shared examples"],["Design the grade data model",4,0.2,"Must support weighted categories"],["Build the grade entry screen",7,0.3,"Large table with keyboard entry"],["Build the grade release workflow",5,0.4,"State transitions plus permissions"],["Accessibility review and fixes",3,0.3,"Screen reader testing on a data table"],["Unit and integration tests",5,0.2,"Mock the student records service"],["Instructor demo and feedback fixes",4,0.6,"Feedback is unpredictable"]]},
{"name":"Graphics project: final 3D scene","cap":25,"intro":"You have 25 hours this week for the final 3D scene. Estimate each task honestly.","tasks":[["Plan the scene and sketch objects",2,0.1,"You know what you want to build"],["Build meshes for four objects",6,0.4,"Vertex math is fiddly"],["Apply textures",4,0.4,"Image loading problems are common"],["Set up lighting",4,0.3,"Tuning ambient, diffuse and specular takes trial and error"],["Camera controls",3,0.2,"Reuse camera code from an earlier project"],["Clean up and comment the code",2,0.1,"Straightforward"],["Write the project reflection",2,0.1,"Straightforward"]]}
];
// Python versions of Code Builder challenges, keyed by the JavaScript function name. Same tests.
const CODE_PY={
"sumTo": {
"fn": "sum_to",
"prompt": "Write sum_to(n) that returns 1 + 2 + … + n. Return 0 when n is 0 or less.",
"starter": "def sum_to(n):\n    # your code here\n    pass",
"hint": "Use a for loop over range(1, n + 1) with a running total, or the formula n * (n + 1) // 2."
},
"countItems": {
"fn": "count_items",
"prompt": "A grocery store logs every item sold. Write count_items(items) that returns a dictionary mapping each item to how many times it appears. Names are case-sensitive.",
"starter": "def count_items(items):\n    counts = {}\n    # your code here\n    return counts",
"hint": "Loop over items and use counts[item] = counts.get(item, 0) + 1. collections.Counter also works."
},
"compoundBalance": {
"fn": "compound_balance",
"prompt": "Write compound_balance(initial, monthly, rate_percent, years). Each month: add the monthly deposit, then multiply by (1 + rate_percent / 100 / 12). Return the final balance rounded to cents.",
"starter": "def compound_balance(initial, monthly, rate_percent, years):\n    balance = initial\n    # your code here\n    return round(balance, 2)",
"hint": "Loop years * 12 times: balance = (balance + monthly) * (1 + rate_percent / 100 / 12)"
},
"binarySearch": {
"fn": "binary_search",
"prompt": "Write binary_search(sorted_list, target) that returns the index of target in the sorted list, or -1 if it is not there. Aim for O(log n).",
"starter": "def binary_search(sorted_list, target):\n    lo, hi = 0, len(sorted_list) - 1\n    # your code here\n    return -1",
"hint": "While lo <= hi: mid = (lo + hi) // 2. Compare sorted_list[mid] to target and move lo or hi."
},
"factorial": {
"fn": "factorial",
"prompt": "Write factorial(n) using recursion. factorial(0) is 1.",
"starter": "def factorial(n):\n    # base case first!\n    pass",
"hint": "Base case: if n <= 1: return 1. Otherwise return n * factorial(n - 1)."
},
"bubbleSort": {
"fn": "bubble_sort",
"prompt": "Write bubble_sort(values) that returns a new list sorted from smallest to largest, using bubble sort (no sorted() or .sort()).",
"starter": "def bubble_sort(values):\n    a = list(values)\n    # your code here\n    return a",
"hint": "Nested loops: swap neighbors when a[j] > a[j + 1]. In Python: a[j], a[j + 1] = a[j + 1], a[j]"
},
"canTake": {
"fn": "can_take",
"prompt": "For a university course planner, write can_take(course, completed, prereqs). prereqs maps a course to a list of required courses. Return True if every prerequisite is in completed. A course with no entry has no prerequisites.",
"starter": "def can_take(course, completed, prereqs):\n    # your code here\n    pass",
"hint": "needed = prereqs.get(course, []), then return all(p in completed for p in needed)"
},
"hashIndex": {
"fn": "hash_index",
"prompt": "Write hash_index(key, size): add up the character codes of key (use ord) and return the total modulo size.",
"starter": "def hash_index(key, size):\n    total = 0\n    # your code here\n    return total % size",
"hint": "for ch in key: total += ord(ch)"
},
"isPalindrome": {
"fn": "is_palindrome",
"prompt": "Write is_palindrome(text) that ignores case and anything that is not a letter or digit.",
"starter": "def is_palindrome(text):\n    # your code here\n    pass",
"hint": "cleaned = ''.join(ch.lower() for ch in text if ch.isalnum()), then compare it with cleaned[::-1]."
},
"median": {
"fn": "median",
"prompt": "Write median(nums). Do not change the input. For an even count, return the average of the two middle values.",
"starter": "def median(nums):\n    s = sorted(nums)\n    # your code here",
"hint": "mid = len(s) // 2. Odd length: s[mid]. Even length: (s[mid - 1] + s[mid]) / 2."
},
"stdDev": {
"fn": "std_dev",
"prompt": "Write std_dev(nums) that returns the population standard deviation, rounded to 2 decimal places.",
"starter": "def std_dev(nums):\n    mean = sum(nums) / len(nums)\n    # your code here",
"hint": "Average the squared differences from the mean (the variance), take the square root (** 0.5 or math.sqrt), then round(x, 2)."
},
"matMul2": {
"fn": "mat_mul2",
"prompt": "Write mat_mul2(a, b) that multiplies two 2×2 matrices given as lists of rows.",
"starter": "def mat_mul2(a, b):\n    # return [[?, ?], [?, ?]]\n    pass",
"hint": "Entry [i][j] is a[i][0] * b[0][j] + a[i][1] * b[1][j]. A nested list comprehension works well."
},
"implies": {
"fn": "implies",
"prompt": "Write implies(p, q) that returns the truth value of p → q.",
"starter": "def implies(p, q):\n    # your code here\n    pass",
"hint": "p → q is only false when p is True and q is False. It is equivalent to (not p) or q."
},
"isStrongPassword": {
"fn": "is_strong_password",
"prompt": "Write is_strong_password(pw): True only if it has at least 12 characters, an uppercase letter, a lowercase letter and a digit.",
"starter": "def is_strong_password(pw):\n    # your code here\n    pass",
"hint": "Check len(pw) >= 12 and use any(ch.isupper() for ch in pw), and the same for islower and isdigit."
},
"escapeHtml": {
"fn": "escape_html",
"prompt": "Prevent XSS: write escape_html(text) that replaces & < > \" and ' with &amp; &lt; &gt; &quot; and &#39;.",
"starter": "def escape_html(text):\n    # your code here\n    pass",
"hint": "Replace & first, or you will double-escape the others. Chained .replace() calls work; so does html.escape(text, quote=True), but check what it outputs for '."
},
"countVowels": {
"fn": "count_vowels",
"prompt": "Translate this C++ function into a Python function named count_vowels.",
"starter": "def count_vowels(s):\n    # your code here\n    pass",
"hint": "for ch in s works like the range-based for; use ch.lower() in 'aeiou'."
},
"maxValue": {
"fn": "max_value",
"prompt": "Translate this Java method into a Python function named max_value.",
"starter": "def max_value(nums):\n    # your code here\n    pass",
"hint": "Drop the types and braces; use for i in range(1, len(nums)). (Python's built-in max() would also work, but try the loop.)"
}
};
