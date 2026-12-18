/** Two unseen questions per section. Check reasoning after each attempt. */
export const mock = [
  [
    "Quantitative aptitude",
    "A and B share ₹8,400 in the ratio 3:4. A spends 25% of her share and B spends 40% of his. What is the ratio of their remaining amounts?",
    "15:16. One part is ₹1,200. A keeps 0.75 × 3,600 = ₹2,700 and B keeps 0.60 × 4,800 = ₹2,880. Divide both by 180.",
    "Cancel the common value of one part. Keep 3 × 75 : 4 × 60 = 225 : 240 = 15 : 16.",
  ],
  [
    "Logical reasoning",
    "Four candidates P, Q, R and S face north in a row. R is immediately left of Q. P is somewhere to the right of Q. S is not at either end. Who is second from the right?",
    "S. Treat RQ as a block. It must precede P. The only order with S in an interior seat is R, Q, S, P.",
    "Reserve the ends first. S cannot be first, P needs Q before it, and Q needs R. So RQ starts the row and S takes seat 3.",
  ],
  [
    "Verbal ability",
    "Correct the sentence and explain why. “Neither the applicants nor the recruiter were told that the venue had changed.”",
    "Use “was told”. With neither…nor, the verb agrees with the nearer subject, the singular “recruiter”. “Had changed” correctly places the change before the notification.",
    "Cover everything before “nor”. Read “the recruiter was told” to check agreement.",
  ],
  [
    "Programming fundamentals",
    "In C, what does this print?\nint x = 4, y = 1;\nif (x < 3 && ++y) x++;\nprintf(\"%d %d\", x, y);",
    "4 1. The left operand is false, so && skips ++y. The if body also does not run.",
    "Cross out the right side of && as soon as the left side fails. Neither increment runs.",
  ],
  [
    "Object-oriented programming",
    "In Java, Parent defines static label() returning P and instance id() returning 1. Child hides label() with C and overrides id() with 2. For Parent p = new Child(), what do p.label() and p.id() return?",
    "P and 2. The reference type selects the static method at compile time. The actual object selects the overridden instance method at runtime.",
    "Circle static and look left of the assignment for Parent. For the override, look right at new Child().",
  ],
  [
    "Data structures and algorithms",
    "A queue starts empty. Enqueue 4, 7, 9. Twice, dequeue one item and push it on an empty-at-first stack. Pop the stack once, enqueue that value, then dequeue. What value comes out and what remains in the stack?",
    "9 comes out and 4 remains on the stack. The stack first holds 4 under 7. Moving 7 back leaves the queue [9, 7].",
    "Track only the exposed ends. After two removals, 9 leads the queue. Returning the top item exposes 4 in the stack.",
  ],
  [
    "Complexity",
    "For positive n, what is the tight time bound? Assume constant work per visit and unbounded integers.\nfor (i = n; i > 0; i = floor(i/2))\n    repeat i times: visit()",
    "Θ(n). The visit counts sum to n + floor(n/2) + …, at least n and less than 2n.",
    "Halving the work each round gives a geometric sum bounded by twice the first term. The first round alone costs n.",
  ],
  [
    "Quantitative aptitude",
    "A can finish a job alone in 12 days, B in 18. They work together for 3 days. Then A leaves and B doubles his usual rate. How many more days are needed?",
    "5¼ days. They finish 3 × (1/12 + 1/18) = 5/12. The remaining 7/12 divided by 2/18 is 21/4 days.",
    "Use 36 units of work. Together they do 3 + 2 units a day, leaving 36 − 15 = 21. At 4 per day B needs 21/4 days.",
  ],
  [
    "Logical reasoning",
    "All architects are designers. Some designers are mentors. No mentor is a trainee. Which must follow? I. Some designers are not trainees. II. No architect is a trainee.",
    "Only I. The designers who mentor cannot be trainees. The architects need not overlap with those mentors and may include trainees.",
    "Follow one designer who mentors. This proves I. Nothing puts all architects inside that group, so II can fail.",
  ],
  [
    "Verbal ability",
    "Read the report. “After interview slots doubled, the waiting list shrank by one third. Applications also fell that week.” Can the shorter list be attributed entirely to more slots? Give a reason.",
    "No. Both the capacity and the incoming demand changed. Without a comparison holding demand fixed, the effect of the additional slots cannot be isolated.",
    "Challenge “entirely” by finding one other change. Fewer applications alone could shorten the list.",
  ],
  [
    "Programming fundamentals",
    "Trace f(13) for non-negative integers.\nf(n) = 0 if n = 0, otherwise n % 2 + f(floor(n / 2)). What does the function count?",
    "3. The arguments are 13, 6, 3, 1, 0. The remainders 1, 0, 1, 1 count the set bits of binary 1101.",
    "Recognise repeated division by two with remainders as binary digits. Count the ones in 1101.",
  ],
  [
    "Object-oriented programming",
    "A Java class stores a mutable list of scores. Its field is private and final, but a getter returns the list itself. Can callers alter the scores? How would you prevent that?",
    "Yes. final prevents reassignment, not mutation. For immutable score elements, store a defensive copy using List.copyOf and return that unmodifiable list.",
    "Try getter().clear() on the returned mutable list. If the stored scores vanish, the reference escaped. Copy on input and prevent writes on output.",
  ],
  [
    "Data structures and algorithms",
    "Find the first index of 6 in sorted [1, 3, 6, 6, 6, 9] using a half-open binary search. Which boundary moves on equality?",
    "Index 2, zero-based. Begin with [0, 6). On equality set high = mid so an earlier match stays possible. The midpoints are 3, 1, 2. Check the value at the final low.",
    "For the first match, keep equality on the high side. The first value ≥ 6 sits just after the two smaller values.",
  ],
  [
    "Complexity",
    "A recursive search halves its input size at every call, makes only one recursive call and passes two indices without copying any subarrays. Each frame has constant size. Without tail-call optimisation, what is its auxiliary space?",
    "Θ(log n). Each live frame uses constant space, but about log₂ n frames coexist before the recursive calls return.",
    "Count live calls, not bytes of input. One halving per frame means logarithmic depth and constant space per level.",
  ],
] as const;
