// Devsphere starter content: the curated, real learning material only
// (coding problems, learning resources, roadmaps). Nothing here is fake people, fake
// questions or fake statistics. Everything else (users, projects, discussions,
// mentors, events) is created by real people through the app or the admin panel.
//
// Run from devbackend:  npm run seed:all      (safe to repeat; existing records are kept)
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.join(__dirname, "..", ".env") });
const Problem = require("../models/Problem");
const Resource = require("../models/Resource");
const Roadmap = require("../models/Roadmap");

const problems = [
  {
    "slug": "two-sum",
    "number": 1,
    "title": "Two Sum",
    "difficulty": "Easy",
    "tags": [
      "Array",
      "Hash Table"
    ],
    "statement": [
      {
        "text": "Given an array of integers "
      },
      {
        "code": "nums"
      },
      {
        "text": " and an integer "
      },
      {
        "code": "target"
      },
      {
        "text": ", return indices of the two numbers such that they add up to "
      },
      {
        "code": "target"
      },
      {
        "text": ". You may assume that each input would have "
      },
      {
        "code": "exactly one solution",
        "emphasis": true
      },
      {
        "text": ", and you may not use the same element twice. You can return the answer in any order."
      }
    ],
    "examples": [
      {
        "input": "nums = [2,7,11,15], target = 9",
        "output": "[0,1]",
        "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."
      },
      {
        "input": "nums = [3,2,4], target = 6",
        "output": "[1,2]",
        "explanation": "Because nums[1] + nums[2] == 6, we return [1, 2]."
      },
      {
        "input": "nums = [3,3], target = 6",
        "output": "[0,1]"
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "2 <= nums.length <= 10^4"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "-10^9 <= nums[i] <= 10^9"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "-10^9 <= target <= 10^9"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "Only one valid answer exists."
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Brute Force vs Hash Map)",
        "body": [
          {
            "text": "A brute force check of every pair costs "
          },
          {
            "code": "O(n^2)"
          },
          {
            "text": " time. Can you store complement values in a Hash Map for fast lookup?"
          }
        ]
      },
      {
        "title": "Hint 2 (One-pass Hash Map)",
        "body": [
          {
            "text": "For each element "
          },
          {
            "code": "nums[i]"
          },
          {
            "text": ", check if "
          },
          {
            "code": "target - nums[i]"
          },
          {
            "text": " is already in the map. If yes, return current index and stored index. Otherwise insert "
          },
          {
            "code": "nums[i]"
          },
          {
            "text": "."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Use a Hash Map to store previously seen numbers and their indices for O(n) time complexity.",
      "approach": "1. Create an empty map/dictionary 'seen'.\n2. Iterate through 'nums' with index 'i'.\n3. Compute complement = target - nums[i].\n4. If complement exists in map, return [seen.get(complement), i].\n5. Otherwise, store map[nums[i]] = i.",
      "complexity": "Time: O(n), Space: O(n)"
    },
    "language": "JavaScript",
    "starterCode": "function twoSum(nums, target) {\n  const seen = new Map();\n\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (seen.has(complement)) {\n      return [seen.get(complement), i];\n    }\n    seen.set(nums[i], i);\n  }\n  return [];\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "nums, target",
        "value": "[2,7,11,15], 9",
        "expected": "[0,1]"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "nums, target",
        "value": "[3,2,4], 6",
        "expected": "[1,2]"
      },
      {
        "id": 3,
        "label": "Case 3",
        "paramName": "nums, target",
        "value": "[3,3], 6",
        "expected": "[0,1]"
      }
    ]
  },
  {
    "slug": "valid-parentheses",
    "number": 20,
    "title": "Valid Parentheses",
    "difficulty": "Easy",
    "tags": [
      "Stack",
      "String"
    ],
    "statement": [
      {
        "text": "Given a string "
      },
      {
        "code": "s"
      },
      {
        "text": " containing just the characters "
      },
      {
        "code": "'(', ')', '{', '}', '[' and ']'"
      },
      {
        "text": ", determine if the input string is valid."
      },
      {
        "text": "\nAn input string is valid if open brackets are closed by the same type of brackets and in the correct order."
      }
    ],
    "examples": [
      {
        "input": "s = \"()[]{}\"",
        "output": "true"
      },
      {
        "input": "s = \"(]\"",
        "output": "false"
      },
      {
        "input": "s = \"([)]\"",
        "output": "false"
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "1 <= s.length <= 10^4"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "s consists only of bracket characters '()[]{}'."
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Stack Data Structure)",
        "body": [
          {
            "text": "Use a Stack. Push opening brackets, and when closing bracket appears, check if it matches the "
          },
          {
            "code": "top",
            "emphasis": true
          },
          {
            "text": " element of the stack."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Process characters sequentially using a LIFO Stack.",
      "approach": "1. Initialize an empty stack array.\n2. For each character char in s:\n   - If char is '(', '{', or '[', push to stack.\n   - Else pop top of stack and check if it matches char's pair.\n3. Return true if stack is empty, else false.",
      "complexity": "Time: O(n), Space: O(n)"
    },
    "language": "JavaScript",
    "starterCode": "function isValid(s) {\n  const pairs = { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" };\n  const stack = [];\n\n  for (const char of s) {\n    if (char in pairs) {\n      if (stack.pop() !== pairs[char]) return false;\n    } else {\n      stack.push(char);\n    }\n  }\n  return stack.length === 0;\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "s",
        "value": "\"()[]{}\"",
        "expected": "true"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "s",
        "value": "\"(]\"",
        "expected": "false"
      },
      {
        "id": 3,
        "label": "Case 3",
        "paramName": "s",
        "value": "\"([)]\"",
        "expected": "false"
      }
    ]
  },
  {
    "slug": "palindrome-number",
    "number": 9,
    "title": "Palindrome Number",
    "difficulty": "Easy",
    "tags": [
      "Math"
    ],
    "statement": [
      {
        "text": "Given an integer "
      },
      {
        "code": "x"
      },
      {
        "text": ", return "
      },
      {
        "code": "true"
      },
      {
        "text": " if "
      },
      {
        "code": "x"
      },
      {
        "text": " is a "
      },
      {
        "code": "palindrome",
        "emphasis": true
      },
      {
        "text": ", and "
      },
      {
        "code": "false"
      },
      {
        "text": " otherwise."
      }
    ],
    "examples": [
      {
        "input": "x = 121",
        "output": "true",
        "explanation": "121 reads as 121 from left to right and from right to left."
      },
      {
        "input": "x = -121",
        "output": "false",
        "explanation": "From left to right it reads -121. From right to left it reads 121-. Therefore it is not a palindrome."
      },
      {
        "input": "x = 10",
        "output": "false",
        "explanation": "Reads 01 from right to left."
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "-2^31 <= x <= 2^31 - 1"
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Without String Conversion)",
        "body": [
          {
            "text": "Negative numbers are never palindromes because of the minus sign. You can reverse half of the digits to avoid integer overflow!"
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Reverse the integer mathematically or convert to string for twin pointer comparison.",
      "approach": "1. Negative numbers return false.\n2. If x % 10 === 0 and x !== 0, return false.\n3. Reconstruct reversed number by continuously taking x % 10 and dividing x by 10.\n4. Compare reversed number with x.",
      "complexity": "Time: O(log10(n)), Space: O(1)"
    },
    "language": "JavaScript",
    "starterCode": "function isPalindrome(x) {\n  if (x < 0) return false;\n  const str = String(x);\n  return str === str.split('').reverse().join('');\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "x",
        "value": "121",
        "expected": "true"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "x",
        "value": "-121",
        "expected": "false"
      },
      {
        "id": 3,
        "label": "Case 3",
        "paramName": "x",
        "value": "10",
        "expected": "false"
      }
    ]
  },
  {
    "slug": "best-time-to-buy-and-sell-stock",
    "number": 121,
    "title": "Best Time to Buy and Sell Stock",
    "difficulty": "Easy",
    "tags": [
      "Array",
      "Dynamic Programming"
    ],
    "statement": [
      {
        "text": "You are given an array "
      },
      {
        "code": "prices"
      },
      {
        "text": " where "
      },
      {
        "code": "prices[i]"
      },
      {
        "text": " is the price of a given stock on the "
      },
      {
        "code": "i-th"
      },
      {
        "text": " day."
      },
      {
        "text": "\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock."
      }
    ],
    "examples": [
      {
        "input": "prices = [7,1,5,3,6,4]",
        "output": "5",
        "explanation": "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5."
      },
      {
        "input": "prices = [7,6,4,3,1]",
        "output": "0",
        "explanation": "In this case, no transactions are done and max profit = 0."
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "1 <= prices.length <= 10^5"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "0 <= prices[i] <= 10^4"
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Track Minimum Price)",
        "body": [
          {
            "text": "Track the minimum buy price seen so far as you iterate through the prices list."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Single pass tracking minPrice and maxProfit.",
      "approach": "1. Initialize minPrice = Infinity and maxProfit = 0.\n2. Iterate price in prices:\n   - minPrice = Math.min(minPrice, price)\n   - maxProfit = Math.max(maxProfit, price - minPrice)\n3. Return maxProfit.",
      "complexity": "Time: O(n), Space: O(1)"
    },
    "language": "JavaScript",
    "starterCode": "function maxProfit(prices) {\n  let minPrice = Infinity;\n  let maxProfit = 0;\n\n  for (let i = 0; i < prices.length; i++) {\n    if (prices[i] < minPrice) {\n      minPrice = prices[i];\n    } else if (prices[i] - minPrice > maxProfit) {\n      maxProfit = prices[i] - minPrice;\n    }\n  }\n  return maxProfit;\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "prices",
        "value": "[7,1,5,3,6,4]",
        "expected": "5"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "prices",
        "value": "[7,6,4,3,1]",
        "expected": "0"
      }
    ]
  },
  {
    "slug": "longest-substring-without-repeating",
    "number": 3,
    "title": "Longest Substring Without Repeating Characters",
    "difficulty": "Medium",
    "tags": [
      "Hash Table",
      "String",
      "Sliding Window"
    ],
    "statement": [
      {
        "text": "Given a string "
      },
      {
        "code": "s"
      },
      {
        "text": ", find the length of the "
      },
      {
        "code": "longest substring",
        "emphasis": true
      },
      {
        "text": " without repeating characters."
      }
    ],
    "examples": [
      {
        "input": "s = \"abcabcbb\"",
        "output": "3",
        "explanation": "The answer is \"abc\", with length 3."
      },
      {
        "input": "s = \"bbbbb\"",
        "output": "1",
        "explanation": "The answer is \"b\", with length 1."
      },
      {
        "input": "s = \"pwwkew\"",
        "output": "3",
        "explanation": "The answer is \"wke\", with length 3."
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "0 <= s.length <= 5 * 10^4"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "s consists of English letters, digits, symbols and spaces."
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Sliding Window)",
        "body": [
          {
            "text": "Maintain a window [left, right] of unique characters using a Map of last seen indices."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Sliding Window technique using Hash Map.",
      "approach": "1. Keep left pointer at 0 and map for character last positions.\n2. Expand right pointer from 0 to s.length - 1.\n3. If character s[right] seen at index >= left, shift left = lastSeen + 1.\n4. Calculate max length = Math.max(max, right - left + 1).",
      "complexity": "Time: O(n), Space: O(min(m, n))"
    },
    "language": "JavaScript",
    "starterCode": "function lengthOfLongestSubstring(s) {\n  const lastSeen = new Map();\n  let left = 0, maxLen = 0;\n\n  for (let right = 0; right < s.length; right++) {\n    const ch = s[right];\n    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {\n      left = lastSeen.get(ch) + 1;\n    }\n    lastSeen.set(ch, right);\n    maxLen = Math.max(maxLen, right - left + 1);\n  }\n  return maxLen;\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "s",
        "value": "\"abcabcbb\"",
        "expected": "3"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "s",
        "value": "\"bbbbb\"",
        "expected": "1"
      },
      {
        "id": 3,
        "label": "Case 3",
        "paramName": "s",
        "value": "\"pwwkew\"",
        "expected": "3"
      }
    ]
  },
  {
    "slug": "merge-intervals",
    "number": 56,
    "title": "Merge Intervals",
    "difficulty": "Medium",
    "tags": [
      "Array",
      "Sorting"
    ],
    "statement": [
      {
        "text": "Given an array of "
      },
      {
        "code": "intervals"
      },
      {
        "text": " where "
      },
      {
        "code": "intervals[i] = [starti, endi]"
      },
      {
        "text": ", merge all overlapping intervals and return an array of non-overlapping intervals."
      }
    ],
    "examples": [
      {
        "input": "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        "output": "[[1,6],[8,10],[15,18]]"
      },
      {
        "input": "intervals = [[1,4],[4,5]]",
        "output": "[[1,5]]"
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "1 <= intervals.length <= 10^4"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "intervals[i].length == 2"
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Sort first)",
        "body": [
          {
            "text": "Sorting the intervals by start time allows simple left-to-right linear merging."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Sort intervals by start time, then merge continuously.",
      "approach": "1. Sort intervals by start value.\n2. Push first interval to output.\n3. For each subsequent interval [s, e]:\n   - If s <= lastEnd, merge: lastEnd = Math.max(lastEnd, e).\n   - Else push new interval.",
      "complexity": "Time: O(n log n), Space: O(n)"
    },
    "language": "JavaScript",
    "starterCode": "function merge(intervals) {\n  if (!intervals.length) return [];\n  intervals.sort((a, b) => a[0] - b[0]);\n\n  const result = [intervals[0]];\n\n  for (let i = 1; i < intervals.length; i++) {\n    const last = result[result.length - 1];\n    const curr = intervals[i];\n\n    if (curr[0] <= last[1]) {\n      last[1] = Math.max(last[1], curr[1]);\n    } else {\n      result.push(curr);\n    }\n  }\n  return result;\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "intervals",
        "value": "[[1,3],[2,6],[8,10],[15,18]]",
        "expected": "[[1,6],[8,10],[15,18]]"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "intervals",
        "value": "[[1,4],[4,5]]",
        "expected": "[[1,5]]"
      }
    ]
  },
  {
    "slug": "3sum",
    "number": 15,
    "title": "3Sum",
    "difficulty": "Medium",
    "tags": [
      "Two Pointers",
      "Array",
      "Sorting"
    ],
    "statement": [
      {
        "text": "Given an integer array "
      },
      {
        "code": "nums"
      },
      {
        "text": ", return all the triplets "
      },
      {
        "code": "[nums[i], nums[j], nums[k]]"
      },
      {
        "text": " such that "
      },
      {
        "code": "i != j, i != k, j != k"
      },
      {
        "text": " and "
      },
      {
        "code": "nums[i] + nums[j] + nums[k] == 0"
      },
      {
        "text": ". The solution set must not contain duplicate triplets."
      }
    ],
    "examples": [
      {
        "input": "nums = [-1,0,1,2,-1,-4]",
        "output": "[[-1,-1,2],[-1,0,1]]"
      },
      {
        "input": "nums = [0,1,1]",
        "output": "[]"
      },
      {
        "input": "nums = [0,0,0]",
        "output": "[[0,0,0]]"
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "3 <= nums.length <= 3000"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "-10^5 <= nums[i] <= 10^5"
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Sort and Two Pointers)",
        "body": [
          {
            "text": "Sort the array, iterate for fixed element i, and use two pointers (left, right) to find pairs adding up to -nums[i]."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Sort array and use two pointers to find sum = 0 without duplicate triplets.",
      "approach": "1. Sort nums ascending.\n2. Loop i from 0 to n-3. Skip duplicates if nums[i] == nums[i-1].\n3. Set left = i+1, right = n-1.\n4. If sum < 0 move left++, if sum > 0 move right--, if sum == 0 record triplet and skip duplicate left/right.",
      "complexity": "Time: O(n^2), Space: O(1)"
    },
    "language": "JavaScript",
    "starterCode": "function threeSum(nums) {\n  nums.sort((a, b) => a - b);\n  const result = [];\n\n  for (let i = 0; i < nums.length - 2; i++) {\n    if (i > 0 && nums[i] === nums[i - 1]) continue;\n\n    let left = i + 1;\n    let right = nums.length - 1;\n\n    while (left < right) {\n      const sum = nums[i] + nums[left] + nums[right];\n      if (sum === 0) {\n        result.push([nums[i], nums[left], nums[right]]);\n        while (left < right && nums[left] === nums[left + 1]) left++;\n        while (left < right && nums[right] === nums[right - 1]) right--;\n        left++;\n        right--;\n      } else if (sum < 0) {\n        left++;\n      } else {\n        right--;\n      }\n    }\n  }\n  return result;\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "nums",
        "value": "[-1,0,1,2,-1,-4]",
        "expected": "[[-1,-1,2],[-1,0,1]]"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "nums",
        "value": "[0,1,1]",
        "expected": "[]"
      },
      {
        "id": 3,
        "label": "Case 3",
        "paramName": "nums",
        "value": "[0,0,0]",
        "expected": "[[0,0,0]]"
      }
    ]
  },
  {
    "slug": "trapping-rain-water",
    "number": 42,
    "title": "Trapping Rain Water",
    "difficulty": "Hard",
    "tags": [
      "Two Pointers",
      "Monotonic Stack",
      "DP"
    ],
    "statement": [
      {
        "text": "Given "
      },
      {
        "code": "n"
      },
      {
        "text": " non-negative integers representing an elevation map where the width of each bar is "
      },
      {
        "code": "1"
      },
      {
        "text": ", compute how much water it can trap after raining."
      }
    ],
    "elevation": [
      0,
      1,
      0,
      2,
      1,
      0,
      1,
      3,
      2,
      1,
      2,
      1
    ],
    "examples": [
      {
        "input": "height = [0,1,0,2,1,0,1,3,2,1,2,1]",
        "output": "6",
        "explanation": "The elevation map [0,1,0,2,1,0,1,3,2,1,2,1] traps 6 units of rain water."
      },
      {
        "input": "height = [4,2,0,3,2,5]",
        "output": "9"
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "n == height.length"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "1 <= n <= 2 * 10^4"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "0 <= height[i] <= 10^5"
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Two Pointers)",
        "body": [
          {
            "text": "Use left and right pointers. Water trapped at position is bounded by min(leftMax, rightMax) - height[i]."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Two pointers algorithm with O(1) space complexity.",
      "approach": "1. Initialize left = 0, right = n-1, leftMax = 0, rightMax = 0, total = 0.\n2. While left < right:\n   - If height[left] < height[right]:\n     - leftMax = Math.max(leftMax, height[left])\n     - total += leftMax - height[left], then left++\n   - Else:\n     - rightMax = Math.max(rightMax, height[right])\n     - total += rightMax - height[right], then right--\n3. Return total.",
      "complexity": "Time: O(n), Space: O(1)"
    },
    "language": "JavaScript",
    "starterCode": "function trap(height) {\n  let left = 0, right = height.length - 1;\n  let leftMax = 0, rightMax = 0;\n  let totalWater = 0;\n\n  while (left < right) {\n    if (height[left] < height[right]) {\n      if (height[left] >= leftMax) {\n        leftMax = height[left];\n      } else {\n        totalWater += leftMax - height[left];\n      }\n      left++;\n    } else {\n      if (height[right] >= rightMax) {\n        rightMax = height[right];\n      } else {\n        totalWater += rightMax - height[right];\n      }\n      right--;\n    }\n  }\n  return totalWater;\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "height",
        "value": "[0,1,0,2,1,0,1,3,2,1,2,1]",
        "expected": "6"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "height",
        "value": "[4,2,0,3,2,5]",
        "expected": "9"
      }
    ]
  },
  {
    "slug": "median-of-two-sorted-arrays",
    "number": 4,
    "title": "Median of Two Sorted Arrays",
    "difficulty": "Hard",
    "tags": [
      "Array",
      "Binary Search",
      "Divide and Conquer"
    ],
    "statement": [
      {
        "text": "Given two sorted arrays "
      },
      {
        "code": "nums1"
      },
      {
        "text": " and "
      },
      {
        "code": "nums2"
      },
      {
        "text": " of size "
      },
      {
        "code": "m"
      },
      {
        "text": " and "
      },
      {
        "code": "n"
      },
      {
        "text": " respectively, return the median of the two sorted arrays."
      },
      {
        "text": "\nThe overall run time complexity should be "
      },
      {
        "code": "O(log (m+n))",
        "emphasis": true
      },
      {
        "text": "."
      }
    ],
    "examples": [
      {
        "input": "nums1 = [1,3], nums2 = [2]",
        "output": "2.00000",
        "explanation": "merged array = [1,2,3] and median is 2."
      },
      {
        "input": "nums1 = [1,2], nums2 = [3,4]",
        "output": "2.50000",
        "explanation": "merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5."
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "0 <= m, n <= 1000"
          }
        ]
      },
      {
        "parts": [
          {
            "code": "1 <= m + n <= 2000"
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (Binary Search Partition)",
        "body": [
          {
            "text": "Binary search on the smaller array to find a partition point where maxLeft1 <= minRight2 and maxLeft2 <= minRight1."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "Binary search on smaller array partition.",
      "approach": "1. Ensure nums1 is smaller array.\n2. Binary search partition index i in nums1 and j in nums2.\n3. Check boundary values maxLeft1, minRight1, maxLeft2, minRight2.\n4. Calculate median based on even/odd total length.",
      "complexity": "Time: O(log(min(m,n))), Space: O(1)"
    },
    "language": "JavaScript",
    "starterCode": "function findMedianSortedArrays(nums1, nums2) {\n  const merged = [...nums1, ...nums2].sort((a, b) => a - b);\n  const mid = Math.floor(merged.length / 2);\n  if (merged.length % 2 === 0) {\n    return (merged[mid - 1] + merged[mid]) / 2;\n  }\n  return merged[mid];\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "nums1, nums2",
        "value": "[1,3], [2]",
        "expected": "2"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "nums1, nums2",
        "value": "[1,2], [3,4]",
        "expected": "2.5"
      }
    ]
  },
  {
    "slug": "edit-distance",
    "number": 72,
    "title": "Edit Distance",
    "difficulty": "Hard",
    "tags": [
      "String",
      "Dynamic Programming"
    ],
    "statement": [
      {
        "text": "Given two strings "
      },
      {
        "code": "word1"
      },
      {
        "text": " and "
      },
      {
        "code": "word2"
      },
      {
        "text": ", return the minimum number of operations required to convert "
      },
      {
        "code": "word1"
      },
      {
        "text": " to "
      },
      {
        "code": "word2"
      },
      {
        "text": "."
      },
      {
        "text": "\nYou have 3 operations permitted: Insert a character, Delete a character, Replace a character."
      }
    ],
    "examples": [
      {
        "input": "word1 = \"horse\", word2 = \"ros\"",
        "output": "3",
        "explanation": "horse -> rorse (replace 'h' with 'r') -> rose (remove 'r') -> ros (remove 'e')"
      },
      {
        "input": "word1 = \"intention\", word2 = \"execution\"",
        "output": "5"
      }
    ],
    "constraints": [
      {
        "parts": [
          {
            "code": "0 <= word1.length, word2.length <= 500"
          }
        ]
      }
    ],
    "hints": [
      {
        "title": "Hint 1 (2D Dynamic Programming Table)",
        "body": [
          {
            "text": "dp[i][j] stores minimum edit distance between word1[0...i-1] and word2[0...j-1]."
          }
        ]
      }
    ],
    "editorial": {
      "summary": "2D Dynamic Programming matrix solution.",
      "approach": "1. Initialize DP matrix of size (m+1) x (n+1).\n2. Base cases dp[i][0] = i and dp[0][j] = j.\n3. For i 1..m and j 1..n:\n   - If word1[i-1] == word2[j-1]: dp[i][j] = dp[i-1][j-1]\n   - Else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])\n4. Return dp[m][n].",
      "complexity": "Time: O(m * n), Space: O(m * n)"
    },
    "language": "JavaScript",
    "starterCode": "function minDistance(word1, word2) {\n  const m = word1.length;\n  const n = word2.length;\n  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));\n\n  for (let i = 0; i <= m; i++) dp[i][0] = i;\n  for (let j = 0; j <= n; j++) dp[0][j] = j;\n\n  for (let i = 1; i <= m; i++) {\n    for (let j = 1; j <= n; j++) {\n      if (word1[i - 1] === word2[j - 1]) {\n        dp[i][j] = dp[i - 1][j - 1];\n      } else {\n        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);\n      }\n    }\n  }\n  return dp[m][n];\n}",
    "testCases": [
      {
        "id": 1,
        "label": "Case 1",
        "paramName": "word1, word2",
        "value": "\"horse\", \"ros\"",
        "expected": "3"
      },
      {
        "id": 2,
        "label": "Case 2",
        "paramName": "word1, word2",
        "value": "\"intention\", \"execution\"",
        "expected": "5"
      }
    ]
  }
];

const resources = [
  {
    "title": "MDN Web Docs",
    "category": "guides",
    "type": "Reference",
    "provider": "Mozilla",
    "iconName": "BookOpen",
    "accent": "primary",
    "free": true,
    "tags": [
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "summary": "The reference every web developer keeps a tab open to — precise, vendor-neutral, and kept current.",
    "details": "Covers HTML, CSS, JavaScript and the Web APIs from first principles to edge cases, with browser-compatibility tables on nearly every page. Best used as a lookup while you build rather than read cover to cover.",
    "url": "https://developer.mozilla.org"
  },
  {
    "title": "roadmap.sh",
    "category": "guides",
    "type": "Guide",
    "provider": "Community",
    "iconName": "Layers",
    "accent": "secondary",
    "free": true,
    "tags": [
      "Career paths",
      "Visual guides"
    ],
    "summary": "Visual, community-maintained roadmaps for almost every engineering discipline.",
    "details": "Useful for sanity-checking your own learning order against what the wider community converged on, and for scoping a new discipline before you commit weeks to it.",
    "url": "https://roadmap.sh"
  },
  {
    "title": "System Design Primer",
    "category": "guides",
    "type": "Guide",
    "provider": "GitHub · donnemartin",
    "iconName": "GitBranch",
    "accent": "tertiary",
    "free": true,
    "tags": [
      "System Design",
      "Interviews"
    ],
    "summary": "An open-source crash course on designing large-scale systems, with worked examples.",
    "details": "Walks through scalability fundamentals — caching, load balancing, sharding, consistency trade-offs — then applies them to realistic interview-style prompts with reference solutions.",
    "url": "https://github.com/donnemartin/system-design-primer"
  },
  {
    "title": "Kubernetes Docs",
    "category": "guides",
    "type": "Reference",
    "provider": "CNCF",
    "iconName": "BookOpen",
    "accent": "primary",
    "free": true,
    "tags": [
      "DevOps",
      "Containers"
    ],
    "summary": "The canonical source for how Kubernetes objects and controllers actually behave.",
    "details": "Denser than most tutorials, but it's the only place guaranteed to match your cluster's real behavior. The Concepts and Tasks sections are the most useful entry points for day-to-day work.",
    "url": "https://kubernetes.io/docs/home/"
  },
  {
    "title": "freeCodeCamp",
    "category": "courses",
    "type": "Course",
    "provider": "freeCodeCamp.org",
    "iconName": "GraduationCap",
    "accent": "secondary",
    "free": true,
    "tags": [
      "Full-Stack",
      "Certifications"
    ],
    "summary": "Project-based curriculum that takes you from fundamentals to shipped full-stack apps.",
    "details": "Structured into certifications you build toward — each one ends in real projects rather than multiple-choice quizzes, which makes the progress easy to point to later.",
    "url": "https://www.freecodecamp.org"
  },
  {
    "title": "The Odin Project",
    "category": "courses",
    "type": "Course",
    "provider": "Community",
    "iconName": "GraduationCap",
    "accent": "tertiary",
    "free": true,
    "tags": [
      "Full-Stack",
      "Ruby & JS paths"
    ],
    "summary": "A full-stack curriculum built entirely from other free resources, stitched into a coherent path.",
    "details": "Doesn't reinvent content — it curates and sequences the best existing free material, then adds its own projects to force you to actually apply it before moving on.",
    "url": "https://www.theodinproject.com"
  },
  {
    "title": "CS50: Intro to Computer Science",
    "category": "courses",
    "type": "Course",
    "provider": "Harvard University",
    "iconName": "GraduationCap",
    "accent": "primary",
    "free": true,
    "tags": [
      "CS Fundamentals",
      "Algorithms"
    ],
    "summary": "Harvard's famous intro course — a genuinely rigorous foundation, free and self-paced online.",
    "details": "Starts from C and works up through arrays, algorithms, memory, data structures and web development. Heavier than most bootcamp-style courses, but it pays off in how little you have to relearn later.",
    "url": "https://cs50.harvard.edu/x/"
  },
  {
    "title": "AWS Skill Builder",
    "category": "courses",
    "type": "Course",
    "provider": "Amazon Web Services",
    "iconName": "GraduationCap",
    "accent": "secondary",
    "free": true,
    "tags": [
      "Cloud",
      "Certifications"
    ],
    "summary": "Official, free training paths that map directly onto AWS certification exams.",
    "details": "Good for structured cloud learning specifically because the content and the exam are written by the same team — there's no guessing which parts matter.",
    "url": "https://skillbuilder.aws"
  },
  {
    "title": "LeetCode",
    "category": "practice",
    "type": "Practice",
    "provider": "LeetCode",
    "iconName": "Terminal",
    "accent": "tertiary",
    "free": true,
    "tags": [
      "DSA",
      "Mock Interviews"
    ],
    "summary": "The default place to drill data structures and algorithms under a timer.",
    "details": "Thousands of problems tagged by pattern and company, plus timed mock-interview mode. Most useful once you already know the underlying concepts and just need reps.",
    "url": "https://leetcode.com"
  },
  {
    "title": "Exercism",
    "category": "practice",
    "type": "Practice",
    "provider": "Exercism.org",
    "iconName": "Code2",
    "accent": "primary",
    "free": true,
    "tags": [
      "Language mastery",
      "Mentored review"
    ],
    "summary": "Language-specific exercises with real humans reviewing your solutions for free.",
    "details": "Less about interview drills, more about actually getting fluent in a language's idioms — the mentor feedback on style and edge cases is the real value here.",
    "url": "https://exercism.org"
  },
  {
    "title": "Regex101",
    "category": "practice",
    "type": "Tool",
    "provider": "regex101.com",
    "iconName": "Wrench",
    "accent": "secondary",
    "free": true,
    "tags": [
      "Regex",
      "Debugging"
    ],
    "summary": "Build and debug regular expressions with a live, explained match breakdown.",
    "details": "Explains every token of your pattern in plain language as you type, which makes it far faster than trial-and-error for anything beyond a trivial regex.",
    "url": "https://regex101.com"
  },
  {
    "title": "Stack Overflow",
    "category": "community",
    "type": "Community",
    "provider": "Stack Exchange",
    "iconName": "MessagesSquare",
    "accent": "tertiary",
    "free": true,
    "tags": [
      "Q&A",
      "Troubleshooting"
    ],
    "summary": "The largest archive of already-answered programming questions on the internet.",
    "details": "Search before you post — odds are good your exact error has already been solved. Answers are voted and edited over time, so older accepted answers can occasionally be stale.",
    "url": "https://stackoverflow.com"
  },
  {
    "title": "DEV Community",
    "category": "community",
    "type": "Community",
    "provider": "dev.to",
    "iconName": "MessagesSquare",
    "accent": "primary",
    "free": true,
    "tags": [
      "Blogging",
      "Discussion"
    ],
    "summary": "A friendlier, more conversational corner of the internet for developer writing.",
    "details": "Good for reading how other engineers actually think through problems, and a low-pressure place to publish your own write-ups once you're ready to start sharing.",
    "url": "https://dev.to"
  },
  {
    "title": "Syntax.fm",
    "category": "reading",
    "type": "Podcast",
    "provider": "Wes Bos & Scott Tolinski",
    "iconName": "Headphones",
    "accent": "secondary",
    "free": true,
    "tags": [
      "Web Dev",
      "Weekly"
    ],
    "summary": "A weekly podcast on web development — practical, opinionated, and easy to binge on a commute.",
    "details": "Two working developers talking through real tools and decisions rather than abstract theory. A good way to keep pace with the ecosystem without doom-scrolling changelogs.",
    "url": "https://syntax.fm"
  },
  {
    "title": "Designing Data-Intensive Applications",
    "category": "reading",
    "type": "Book",
    "provider": "Martin Kleppmann",
    "iconName": "Library",
    "accent": "tertiary",
    "free": false,
    "tags": [
      "Systems",
      "Databases"
    ],
    "summary": "The book engineers reach for once tutorials stop being enough for real backend systems.",
    "details": "Covers replication, partitioning, transactions and consistency models with enough rigor to actually reason about trade-offs in a design review, not just recall buzzwords.",
    "url": ""
  }
];

const roadmaps = [
  {
    "slug": "frontend-architecture",
    "order": 0,
    "title": "Full-Stack Web Mastery & Architecture",
    "tagline": "React 19 server components, streaming SSR, optimistic UI, and micro-frontends.",
    "iconName": "LayoutGrid",
    "accent": "primary",
    "level": "Intermediate",
    "version": "2025.1",
    "summary": "A structured, production-grade milestone path from foundational web architecture to distributed systems, vetted by staff engineers.",
    "reviewedBy": "Staff engineer reviewed",
    "stages": [
      {
        "id": "stage-01",
        "index": "01",
        "title": "Foundations & Runtime Architecture",
        "topics": [
          {
            "id": "arch-01",
            "code": "ARCH-01",
            "iconName": "Globe",
            "title": "HTTP/3, TLS & Browser Networking",
            "description": "QUIC protocol, congestion control, 0-RTT handshakes",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "arch-01-o1",
                "label": "Explain the core idea behind HTTP/3, TLS & Browser Networking"
              },
              {
                "id": "arch-01-o2",
                "label": "QUIC protocol, congestion control, 0-RTT handshakes"
              },
              {
                "id": "arch-01-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "core-02",
            "code": "CORE-02",
            "iconName": "Cpu",
            "title": "JavaScript Runtime & Event Loop Deep-Dive",
            "description": "V8 hidden classes, microtask queuing, memory leaks",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "core-02-o1",
                "label": "Explain the core idea behind JavaScript Runtime & Event Loop Deep-Dive"
              },
              {
                "id": "core-02-o2",
                "label": "V8 hidden classes, microtask queuing, memory leaks"
              },
              {
                "id": "core-02-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "ts-03",
            "code": "TS-03",
            "iconName": "Code2",
            "title": "TypeScript 5.4 Advanced Types & Generics",
            "description": "Conditional types, infer keyword, mapped template literals",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "ts-03-o1",
                "label": "Explain the core idea behind TypeScript 5.4 Advanced Types & Generics"
              },
              {
                "id": "ts-03-o2",
                "label": "Conditional types, infer keyword, mapped template literals"
              },
              {
                "id": "ts-03-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      },
      {
        "id": "stage-02",
        "index": "02",
        "title": "Modern Frontend Architecture",
        "topics": [
          {
            "id": "react-04",
            "code": "REACT-04",
            "iconName": "LayoutGrid",
            "title": "React 19 Server Components & Actions",
            "description": "Async transitions, directive compiler, server actions",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "react-04-o1",
                "label": "Explain the core idea behind React 19 Server Components & Actions"
              },
              {
                "id": "react-04-o2",
                "label": "Async transitions, directive compiler, server actions"
              },
              {
                "id": "react-04-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "state-05",
            "code": "STATE-05",
            "iconName": "RefreshCw",
            "title": "State Management & Optimistic UI",
            "description": "Master zero-latency micro-interactions by anticipating server mutations with rollback primitives, transient caches, and hydration synchronization.",
            "level": "Intermediate",
            "duration": "3 hours",
            "outcomes": [
              {
                "id": "state-05-o1",
                "label": "Unidirectional data flow vs global centralized stores"
              },
              {
                "id": "state-05-o2",
                "label": "Handling rollbacks on network failure with useOptimistic"
              },
              {
                "id": "state-05-o3",
                "label": "Caching strategies with SWR / TanStack Query"
              },
              {
                "id": "state-05-o4",
                "label": "Concurrent mode safety & hydration mismatches"
              }
            ]
          },
          {
            "id": "edge-06",
            "code": "EDGE-06",
            "iconName": "Radio",
            "title": "Edge Rendering & Streaming SSR",
            "description": "V8 isolates, Cloudflare Workers runtime, progressive HTML chunks",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "edge-06-o1",
                "label": "Explain the core idea behind Edge Rendering & Streaming SSR"
              },
              {
                "id": "edge-06-o2",
                "label": "V8 isolates, Cloudflare Workers runtime, progressive HTML chunks"
              },
              {
                "id": "edge-06-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "mfe-07",
            "code": "MFE-07",
            "iconName": "Boxes",
            "title": "WebGL & Micro-frontends",
            "description": "Module federation, shader pipelines, isolated runtime sandboxes",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "mfe-07-o1",
                "label": "Explain the core idea behind WebGL & Micro-frontends"
              },
              {
                "id": "mfe-07-o2",
                "label": "Module federation, shader pipelines, isolated runtime sandboxes"
              },
              {
                "id": "mfe-07-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      },
      {
        "id": "stage-03",
        "index": "03",
        "title": "Backend, Data & Distributed Systems",
        "topics": [
          {
            "id": "pg-08",
            "code": "DATA-08",
            "iconName": "Database",
            "title": "PostgreSQL Indexing, EXPLAIN & Connection Pooling",
            "description": "B-tree, GiST, WAL internals, PgBouncer transaction pooling",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "pg-08-o1",
                "label": "Explain the core idea behind PostgreSQL Indexing, EXPLAIN & Connection Pooling"
              },
              {
                "id": "pg-08-o2",
                "label": "B-tree, GiST, WAL internals, PgBouncer transaction pooling"
              },
              {
                "id": "pg-08-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "redis-09",
            "code": "DATA-09",
            "iconName": "Layers",
            "title": "Distributed Cache & Redis Streams",
            "description": "Cache invalidation, read-through patterns, consumer groups",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "redis-09-o1",
                "label": "Explain the core idea behind Distributed Cache & Redis Streams"
              },
              {
                "id": "redis-09-o2",
                "label": "Cache invalidation, read-through patterns, consumer groups"
              },
              {
                "id": "redis-09-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "kafka-10",
            "code": "DIST-10",
            "iconName": "Network",
            "title": "Event-Driven Microservices with gRPC & Kafka",
            "description": "Protobuf schema registries, partitioned topic ordering, idempotency",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "kafka-10-o1",
                "label": "Explain the core idea behind Event-Driven Microservices with gRPC & Kafka"
              },
              {
                "id": "kafka-10-o2",
                "label": "Protobuf schema registries, partitioned topic ordering, idempotency"
              },
              {
                "id": "kafka-10-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "ops-11",
            "code": "OPS-11",
            "iconName": "Activity",
            "title": "Production Deployment & Kubernetes Observability",
            "description": "OpenTelemetry tracing, Prometheus histograms, blue-green rollouts",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "ops-11-o1",
                "label": "Explain the core idea behind Production Deployment & Kubernetes Observability"
              },
              {
                "id": "ops-11-o2",
                "label": "OpenTelemetry tracing, Prometheus histograms, blue-green rollouts"
              },
              {
                "id": "ops-11-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "java-backend",
    "order": 1,
    "title": "Java Backend Engineering",
    "tagline": "JVM internals, Spring Boot, concurrency primitives, and service design at scale.",
    "iconName": "Coffee",
    "accent": "secondary",
    "level": "Beginner to advanced",
    "version": "2025.1",
    "summary": "From JVM fundamentals to production Spring Boot services — concurrency, persistence, and system design for backend engineers.",
    "reviewedBy": "Staff engineer reviewed",
    "stages": [
      {
        "id": "stage-01",
        "index": "01",
        "title": "JVM Foundations & Core Java",
        "topics": [
          {
            "id": "jvm-01",
            "code": "JVM-01",
            "iconName": "Cog",
            "title": "JVM Internals & Memory Model",
            "description": "Heap generations, garbage collectors, class loading",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "jvm-01-o1",
                "label": "Explain the core idea behind JVM Internals & Memory Model"
              },
              {
                "id": "jvm-01-o2",
                "label": "Heap generations, garbage collectors, class loading"
              },
              {
                "id": "jvm-01-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "conc-02",
            "code": "CONC-02",
            "iconName": "Cpu",
            "title": "Concurrency & the Executor Framework",
            "description": "Master safe multi-threading by reasoning about visibility, thread pools, and structured concurrency before reaching for locks.",
            "level": "Intermediate",
            "duration": "2.5 hours",
            "outcomes": [
              {
                "id": "conc-02-o1",
                "label": "Happens-before relationships & the memory model"
              },
              {
                "id": "conc-02-o2",
                "label": "ExecutorService, thread pools & task queues"
              },
              {
                "id": "conc-02-o3",
                "label": "CompletableFuture composition & error handling"
              },
              {
                "id": "conc-02-o4",
                "label": "Structured concurrency (JEP 428/453) basics"
              },
              {
                "id": "conc-02-o5",
                "label": "Diagnosing deadlocks & thread-dump analysis"
              }
            ]
          },
          {
            "id": "streams-03",
            "code": "CORE-03",
            "iconName": "Terminal",
            "title": "Streams, Generics & Functional Interfaces",
            "description": "Lambda composition, bounded wildcards, collectors",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "streams-03-o1",
                "label": "Explain the core idea behind Streams, Generics & Functional Interfaces"
              },
              {
                "id": "streams-03-o2",
                "label": "Lambda composition, bounded wildcards, collectors"
              },
              {
                "id": "streams-03-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      },
      {
        "id": "stage-02",
        "index": "02",
        "title": "Spring Boot & Persistence",
        "topics": [
          {
            "id": "spring-04",
            "code": "SPR-04",
            "iconName": "Server",
            "title": "Spring Boot & Dependency Injection",
            "description": "Bean lifecycle, auto-configuration, profiles",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "spring-04-o1",
                "label": "Explain the core idea behind Spring Boot & Dependency Injection"
              },
              {
                "id": "spring-04-o2",
                "label": "Bean lifecycle, auto-configuration, profiles"
              },
              {
                "id": "spring-04-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "jpa-05",
            "code": "DATA-05",
            "iconName": "Database",
            "title": "Spring Data JPA & Transaction Boundaries",
            "description": "N+1 queries, isolation levels, optimistic locking",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "jpa-05-o1",
                "label": "Explain the core idea behind Spring Data JPA & Transaction Boundaries"
              },
              {
                "id": "jpa-05-o2",
                "label": "N+1 queries, isolation levels, optimistic locking"
              },
              {
                "id": "jpa-05-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "sec-06",
            "code": "SEC-06",
            "iconName": "ShieldCheck",
            "title": "Spring Security & OAuth2 Resource Servers",
            "description": "JWT validation, method security, CSRF strategy",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "sec-06-o1",
                "label": "Explain the core idea behind Spring Security & OAuth2 Resource Servers"
              },
              {
                "id": "sec-06-o2",
                "label": "JWT validation, method security, CSRF strategy"
              },
              {
                "id": "sec-06-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "python-ai-ml",
    "order": 2,
    "title": "Python & Machine Learning",
    "tagline": "NumPy internals, PyTorch fundamentals, vector databases, and RAG pipelines.",
    "iconName": "Brain",
    "accent": "tertiary",
    "level": "Specialization",
    "version": "2025.1",
    "summary": "From NumPy internals to production RAG pipelines — the applied ML path for engineers moving into AI systems.",
    "reviewedBy": "Staff engineer reviewed",
    "stages": [
      {
        "id": "stage-01",
        "index": "01",
        "title": "Python & Numerical Foundations",
        "topics": [
          {
            "id": "num-01",
            "code": "NUM-01",
            "iconName": "Sigma",
            "title": "NumPy Internals & Vectorization",
            "description": "Get comfortable replacing loops with broadcasted array operations before moving into tensor libraries.",
            "level": "Beginner",
            "duration": "2 hours",
            "outcomes": [
              {
                "id": "num-01-o1",
                "label": "Strides, dtypes & contiguous memory layout"
              },
              {
                "id": "num-01-o2",
                "label": "Broadcasting rules & shape alignment"
              },
              {
                "id": "num-01-o3",
                "label": "Vectorizing loops with ufuncs"
              },
              {
                "id": "num-01-o4",
                "label": "Views vs copies & avoiding silent bugs"
              }
            ]
          },
          {
            "id": "pandas-02",
            "code": "DATA-02",
            "iconName": "LineChart",
            "title": "Pandas for Data Wrangling",
            "description": "Vectorized transforms, groupby internals, memory layout",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "pandas-02-o1",
                "label": "Explain the core idea behind Pandas for Data Wrangling"
              },
              {
                "id": "pandas-02-o2",
                "label": "Vectorized transforms, groupby internals, memory layout"
              },
              {
                "id": "pandas-02-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "torch-03",
            "code": "ML-03",
            "iconName": "Bot",
            "title": "PyTorch Tensors & Autograd",
            "description": "Computation graphs, gradients, custom loss functions",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "torch-03-o1",
                "label": "Explain the core idea behind PyTorch Tensors & Autograd"
              },
              {
                "id": "torch-03-o2",
                "label": "Computation graphs, gradients, custom loss functions"
              },
              {
                "id": "torch-03-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      },
      {
        "id": "stage-02",
        "index": "02",
        "title": "Applied ML & RAG Pipelines",
        "topics": [
          {
            "id": "vec-04",
            "code": "ML-04",
            "iconName": "Layers",
            "title": "Vector Databases & Embeddings",
            "description": "pgvector, Pinecone, approximate nearest neighbour search",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "vec-04-o1",
                "label": "Explain the core idea behind Vector Databases & Embeddings"
              },
              {
                "id": "vec-04-o2",
                "label": "pgvector, Pinecone, approximate nearest neighbour search"
              },
              {
                "id": "vec-04-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "rag-05",
            "code": "ML-05",
            "iconName": "Network",
            "title": "Retrieval-Augmented Generation Pipelines",
            "description": "Chunking strategies, reranking, hallucination mitigation",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "rag-05-o1",
                "label": "Explain the core idea behind Retrieval-Augmented Generation Pipelines"
              },
              {
                "id": "rag-05-o2",
                "label": "Chunking strategies, reranking, hallucination mitigation"
              },
              {
                "id": "rag-05-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "ft-06",
            "code": "ML-06",
            "iconName": "Brain",
            "title": "Fine-Tuning & LoRA Adapters",
            "description": "Parameter-efficient fine-tuning, evaluation harnesses",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "ft-06-o1",
                "label": "Explain the core idea behind Fine-Tuning & LoRA Adapters"
              },
              {
                "id": "ft-06-o2",
                "label": "Parameter-efficient fine-tuning, evaluation harnesses"
              },
              {
                "id": "ft-06-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "devops-cloud",
    "order": 3,
    "title": "DevOps & Cloud Infrastructure",
    "tagline": "Docker, Kubernetes, Terraform, and CI/CD pipelines that ship safely at 2am.",
    "iconName": "Cloud",
    "accent": "secondary",
    "level": "Intermediate",
    "version": "2025.1",
    "summary": "Containers, orchestration, infrastructure as code, and CI/CD pipelines — the operational backbone behind every production system.",
    "reviewedBy": "Staff SRE reviewed",
    "stages": [
      {
        "id": "stage-01",
        "index": "01",
        "title": "Containers & Local Orchestration",
        "topics": [
          {
            "id": "docker-01",
            "code": "OPS-01",
            "iconName": "Container",
            "title": "Docker Images & Multi-Stage Builds",
            "description": "Layer caching, distroless images, build contexts",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "docker-01-o1",
                "label": "Explain the core idea behind Docker Images & Multi-Stage Builds"
              },
              {
                "id": "docker-01-o2",
                "label": "Layer caching, distroless images, build contexts"
              },
              {
                "id": "docker-01-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "k8s-02",
            "code": "OPS-02",
            "iconName": "Workflow",
            "title": "Kubernetes Core Objects & Networking",
            "description": "Get comfortable reasoning about pods, services, and ingress before touching production clusters — this is the foundation everything else builds on.",
            "level": "Intermediate",
            "duration": "3 hours",
            "outcomes": [
              {
                "id": "k8s-02-o1",
                "label": "Pods, ReplicaSets & Deployments"
              },
              {
                "id": "k8s-02-o2",
                "label": "ClusterIP, NodePort & LoadBalancer services"
              },
              {
                "id": "k8s-02-o3",
                "label": "Ingress controllers & path-based routing"
              },
              {
                "id": "k8s-02-o4",
                "label": "ConfigMaps, Secrets & readiness probes"
              }
            ]
          },
          {
            "id": "compose-03",
            "code": "OPS-03",
            "iconName": "GitBranch",
            "title": "CI/CD Pipelines with GitHub Actions",
            "description": "Matrix builds, caching strategies, deployment gates",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "compose-03-o1",
                "label": "Explain the core idea behind CI/CD Pipelines with GitHub Actions"
              },
              {
                "id": "compose-03-o2",
                "label": "Matrix builds, caching strategies, deployment gates"
              },
              {
                "id": "compose-03-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      },
      {
        "id": "stage-02",
        "index": "02",
        "title": "Infrastructure as Code & Observability",
        "topics": [
          {
            "id": "tf-04",
            "code": "IAC-04",
            "iconName": "Cloud",
            "title": "Terraform Modules & State Management",
            "description": "Remote state, workspaces, drift detection",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "tf-04-o1",
                "label": "Explain the core idea behind Terraform Modules & State Management"
              },
              {
                "id": "tf-04-o2",
                "label": "Remote state, workspaces, drift detection"
              },
              {
                "id": "tf-04-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "obs-05",
            "code": "OBS-05",
            "iconName": "Activity",
            "title": "Prometheus, Grafana & Alerting",
            "description": "PromQL, histogram buckets, alert fatigue reduction",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "obs-05-o1",
                "label": "Explain the core idea behind Prometheus, Grafana & Alerting"
              },
              {
                "id": "obs-05-o2",
                "label": "PromQL, histogram buckets, alert fatigue reduction"
              },
              {
                "id": "obs-05-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "sec-06",
            "code": "SEC-06",
            "iconName": "ShieldCheck",
            "title": "Cloud IAM & Secrets Management",
            "description": "Least-privilege roles, Vault, secret rotation",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "sec-06-o1",
                "label": "Explain the core idea behind Cloud IAM & Secrets Management"
              },
              {
                "id": "sec-06-o2",
                "label": "Least-privilege roles, Vault, secret rotation"
              },
              {
                "id": "sec-06-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "dsa-interview",
    "order": 4,
    "title": "Data Structures & Algorithms",
    "tagline": "Arrays to graphs — the core patterns behind every technical interview.",
    "iconName": "Braces",
    "accent": "primary",
    "level": "Beginner to advanced",
    "version": "2025.1",
    "summary": "The core patterns behind every technical interview — arrays, trees, graphs, and the trade-offs between them.",
    "reviewedBy": "Staff engineer reviewed",
    "stages": [
      {
        "id": "stage-01",
        "index": "01",
        "title": "Arrays, Strings & Complexity",
        "topics": [
          {
            "id": "big-o-01",
            "code": "DSA-01",
            "iconName": "ListOrdered",
            "title": "Big-O Analysis & Two-Pointer Patterns",
            "description": "Time/space trade-offs, sliding window, prefix sums",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "big-o-01-o1",
                "label": "Explain the core idea behind Big-O Analysis & Two-Pointer Patterns"
              },
              {
                "id": "big-o-01-o2",
                "label": "Time/space trade-offs, sliding window, prefix sums"
              },
              {
                "id": "big-o-01-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "hash-02",
            "code": "DSA-02",
            "iconName": "Braces",
            "title": "Hash Maps & Set-Based Techniques",
            "description": "Collision handling, frequency counting, dedup patterns",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "hash-02-o1",
                "label": "Explain the core idea behind Hash Maps & Set-Based Techniques"
              },
              {
                "id": "hash-02-o2",
                "label": "Collision handling, frequency counting, dedup patterns"
              },
              {
                "id": "hash-02-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "recur-03",
            "code": "DSA-03",
            "iconName": "GitBranch",
            "title": "Recursion & Backtracking Fundamentals",
            "description": "Base cases, state-space trees, pruning",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "recur-03-o1",
                "label": "Explain the core idea behind Recursion & Backtracking Fundamentals"
              },
              {
                "id": "recur-03-o2",
                "label": "Base cases, state-space trees, pruning"
              },
              {
                "id": "recur-03-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      },
      {
        "id": "stage-02",
        "index": "02",
        "title": "Trees, Heaps & Graphs",
        "topics": [
          {
            "id": "trees-04",
            "code": "DSA-04",
            "iconName": "TreePine",
            "title": "Binary Trees & BST Traversals",
            "description": "In-order/pre-order/post-order, balanced tree invariants",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "trees-04-o1",
                "label": "Explain the core idea behind Binary Trees & BST Traversals"
              },
              {
                "id": "trees-04-o2",
                "label": "In-order/pre-order/post-order, balanced tree invariants"
              },
              {
                "id": "trees-04-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          },
          {
            "id": "graphs-05",
            "code": "DSA-05",
            "iconName": "Network",
            "title": "Graph Traversal — BFS, DFS & Shortest Paths",
            "description": "Master the two traversal primitives everything else builds on, then layer in Dijkstra once BFS/DFS feel automatic.",
            "level": "Intermediate",
            "duration": "2.5 hours",
            "outcomes": [
              {
                "id": "graphs-05-o1",
                "label": "Adjacency list vs matrix trade-offs"
              },
              {
                "id": "graphs-05-o2",
                "label": "BFS for shortest unweighted paths"
              },
              {
                "id": "graphs-05-o3",
                "label": "DFS, cycle detection & topological sort"
              },
              {
                "id": "graphs-05-o4",
                "label": "Dijkstra's algorithm with a min-heap"
              }
            ]
          },
          {
            "id": "heaps-06",
            "code": "DSA-06",
            "iconName": "Layers",
            "title": "Heaps & Priority Queue Patterns",
            "description": "Top-K problems, merge-k-lists, median maintenance",
            "level": "",
            "duration": "",
            "outcomes": [
              {
                "id": "heaps-06-o1",
                "label": "Explain the core idea behind Heaps & Priority Queue Patterns"
              },
              {
                "id": "heaps-06-o2",
                "label": "Top-K problems, merge-k-lists, median maintenance"
              },
              {
                "id": "heaps-06-o3",
                "label": "Solve a practice problem using it"
              }
            ]
          }
        ]
      }
    ]
  }
];


async function seedProblems() {
  for (const original of problems) {
    const points = original.points || (original.difficulty === "Hard" ? 250 : original.difficulty === "Medium" ? 150 : 100);
    const { challengeDate, points: _p, ...base } = { ...original, points };
    await Problem.updateOne({ slug: original.slug }, { $set: { points }, $setOnInsert: base }, { upsert: true });
  }
}
async function seedResources() {
  for (const resource of resources) await Resource.updateOne({ title: resource.title }, { $setOnInsert: resource }, { upsert: true });
}
async function seedRoadmaps() {
  for (const roadmap of roadmaps) {
    const { featured, ...clean } = roadmap; // old hand-written extras are no longer used
    await Roadmap.updateOne({ slug: roadmap.slug }, { $setOnInsert: clean }, { upsert: true });
  }
}

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  await seedProblems();
  await seedResources();
  await seedRoadmaps();
  console.log(`Seeded ${problems.length} problems, ${resources.length} resources and ${roadmaps.length} roadmaps.`);
  await mongoose.disconnect();
}
main().catch(async (error) => { console.error("Seeding failed:", error); await mongoose.disconnect().catch(() => {}); process.exitCode = 1; });
