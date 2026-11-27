# ClearPage — AI Evaluation & Faithfulness Plan

## 1. Overview
The verification framework evaluates two core pillars:
1. **RAG Retrieval Quality**: Precision, Recall, and Grounding of source context.
2. **Claim-Level Adaptation Faithfulness**: Ensuring simplified text or video scripts never contradict or invent facts.

---

## 2. Claim-Level Faithfulness Verification Pipeline

```
Adapted Text / Video Script
             │
             ▼
[Claim Decomposition] ──► Extracts atomic propositions (e.g. "Water enters the roots via osmosis.")
             │
             ▼
[Source Chunk Alignment] ──► Fetches original source sentences for each proposition
             │
             ▼
[NLI / LLM Judge Classification]
   ├── SUPPORTED (Directly verified by source)
   ├── CONTRADICTED (Changes original meaning / numerical error)
   └── INSUFFICIENT_EVIDENCE (Adds unsupported claims)
             │
             ▼
[Faithfulness Score Calculation]
   Score = (Supported Claims) / (Total Claims)
             │
             ▼
[Decision Gate]
   • If Score >= 0.90: PASS ("Checked against source" badge issued)
   • If Contradicted > 0 or Score < 0.90:
        Trigger Regeneration (Max 2 attempts).
        If still failing: Display original text with a warning notification.
```

---

## 3. Evaluation Benchmark Suite (30-50 Standard Test Items)
- **Factual Accuracy**: Chemical formulas, anatomical parts, historical dates.
- **Negation & Condition Handling**: Words like "except", "only when", "unless".
- **Numerical Integrity**: Temperatures, percentages, quantities, exponents.
- **RAG Metric Tracking**: Context Relevance, Answer Groundedness, Citation Precision.
