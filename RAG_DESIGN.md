# ClearPage — Multimodal Hybrid RAG Design Specification

## 1. Grounding Principle
ClearPage strictly forbids ungrounded hallucination. Answers, tutor explanations, active recall questions, and video scripts must cite specific `[Document, Page, Passage]` references. If the source material does not contain the answer, the system responds:
> *"I'm not sure based on the uploaded material."* and provides the closest relevant excerpts.

---

## 2. Hybrid Retrieval Architecture

```
                       User Query (Text / Concept)
                                    │
             ┌──────────────────────┴──────────────────────┐
             ▼                                             ▼
     Dense Vector Search                          Sparse Keyword Search
   (Cosine similarity on                        (PostgreSQL Full-Text Search
    pgvector embeddings)                         or BM25 matching)
             │                                             │
      Top-20 Candidates                             Top-20 Candidates
             │                                             │
             └──────────────────────┬──────────────────────┘
                                    │
                                    ▼
                     Reciprocal Rank Fusion (RRF)
                     Score = Σ 1 / (60 + rank_i)
                                    │
                                    ▼
                         Deduplication & Top 10
                                    │
                                    ▼
                     Cross-Encoder / LLM Reranking
                                    │
                                    ▼
                         Top 5 Grounded Passages
```

---

## 3. Chunking Strategy
- **Token target**: 200–500 tokens.
- **Hierarchy preservation**: Every chunk maintains its `heading_path` (e.g. `Biology > Chapter 3 > Cell Membranes > Transport Mechanisms`).
- **Parent-Child context**: Chunks link to parent sections so broad context can be retrieved when fine-grained chunks match.
- **Figure association**: Any paragraph mentioning "Figure 2" or "Chart 1" retains a link to the figure's record and its vision description.

---

## 4. Context Assembly & Prompt Hardening
Source passages are enclosed in sanitized tags:
```xml
<source_context>
  <chunk id="c1" page="14" heading="Photosynthesis > Light Reactions">
    Chlorophyll absorbs blue and red light while reflecting green light...
  </chunk>
</source_context>
```
Instructions explicitly command the model:
1. Rely only on the `<source_context>` block for factual statements.
2. If explaining or providing analogies, explicitly label them as `[Analogy / Example]`.
3. Provide bracketed citations for every fact: `[Page 14]`.
