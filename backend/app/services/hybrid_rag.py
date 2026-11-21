import math
import re
from typing import Any
from pydantic import BaseModel

from app.services.ai.factory import AIServiceFactory
from app.services.chunker import DocumentChunk


class RAGCandidate(BaseModel):
    chunk: DocumentChunk
    score: float
    retrieval_method: str  # "vector", "bm25", or "hybrid"


class GroundedCitation(BaseModel):
    document_id: str
    page_number: int
    heading_path: str
    passage: str


class TutorAnswer(BaseModel):
    answer: str
    citations: list[GroundedCitation]
    is_grounded: bool
    suggested_follow_ups: list[str]


class HybridRAGService:
    def __init__(self, chunks: list[DocumentChunk]):
        self.chunks = chunks
        self.embedding_provider = AIServiceFactory.get_embedding_provider()
        self.llm_provider = AIServiceFactory.get_llm_provider()
        self._chunk_vectors: dict[str, list[float]] = {}

    async def initialize_vectors(self):
        if not self.chunks:
            return
        texts = [f"{c.heading_path}\n{c.text}" for c in self.chunks]
        vectors = await self.embedding_provider.embed_batch(texts)
        for chunk, vec in zip(self.chunks, vectors):
            self._chunk_vectors[chunk.chunk_id] = vec

    def _cosine_similarity(self, vec_a: list[float], vec_b: list[float]) -> float:
        dot = sum(a * b for a, b in zip(vec_a, vec_b))
        norm_a = math.sqrt(sum(a * a for a in vec_a))
        norm_b = math.sqrt(sum(b * b for b in vec_b))
        if norm_a == 0.0 or norm_b == 0.0:
            return 0.0
        return dot / (norm_a * norm_b)

    def _bm25_keyword_search(self, query: str, top_k: int = 10) -> list[tuple[DocumentChunk, float]]:
        words = set(re.findall(r"\w+", query.lower()))
        scores = []
        for chunk in self.chunks:
            chunk_words = re.findall(r"\w+", chunk.text.lower())
            overlap = sum(1 for w in chunk_words if w in words)
            score = overlap / (len(chunk_words) + 10.0)
            if overlap > 0:
                scores.append((chunk, score))
        scores.sort(key=lambda x: x[1], reverse=True)
        return scores[:top_k]

    async def retrieve_hybrid(self, query: str, top_k: int = 5) -> list[RAGCandidate]:
        if not self.chunks:
            return []

        # 1. Semantic Vector retrieval
        query_vector = await self.embedding_provider.embed_text(query)
        vector_candidates = []
        for chunk in self.chunks:
            vec = self._chunk_vectors.get(chunk.chunk_id)
            sim = self._cosine_similarity(query_vector, vec) if vec else 0.0
            vector_candidates.append((chunk, sim))
        vector_candidates.sort(key=lambda x: x[1], reverse=True)

        # 2. Keyword BM25 retrieval
        keyword_candidates = self._bm25_keyword_search(query, top_k=20)

        # 3. Reciprocal Rank Fusion (RRF)
        # Score = Sum 1 / (60 + rank)
        rrf_scores: dict[str, float] = {}
        chunk_map: dict[str, DocumentChunk] = {c.chunk_id: c for c in self.chunks}

        for rank, (chunk, _) in enumerate(vector_candidates[:20]):
            rrf_scores[chunk.chunk_id] = rrf_scores.get(chunk.chunk_id, 0.0) + (1.0 / (60.0 + rank + 1.0))

        for rank, (chunk, _) in enumerate(keyword_candidates):
            rrf_scores[chunk.chunk_id] = rrf_scores.get(chunk.chunk_id, 0.0) + (1.0 / (60.0 + rank + 1.0))

        sorted_rrf = sorted(rrf_scores.items(), key=lambda x: x[1], reverse=True)

        results = []
        for chunk_id, score in sorted_rrf[:top_k]:
            results.append(
                RAGCandidate(
                    chunk=chunk_map[chunk_id],
                    score=score,
                    retrieval_method="hybrid",
                )
            )
        return results

    async def answer_question(
        self,
        query: str,
        learning_mode: str = "original",
    ) -> TutorAnswer:
        candidates = await self.retrieve_hybrid(query, top_k=4)
        if not candidates:
            return TutorAnswer(
                answer="I'm not sure based on the uploaded material.",
                citations=[],
                is_grounded=False,
                suggested_follow_ups=["Try asking about another topic in the document."],
            )

        context_blocks = "\n\n".join(
            [f"--- Passage [Page {c.chunk.page_number} - {c.chunk.heading_path}] ---\n{c.chunk.text}" for c in candidates]
        )

        mode_instructions = {
            "dyslexia": "Use clear, simple sentence structures and explain complex terminology inline.",
            "adhd": "Provide a single focused explanation with one concrete example and a quick check-in question.",
            "low_vision": "Provide a structured, descriptive explanation with clear verbal landmarks.",
            "original": "Provide a direct, accurate explanation citing the document.",
        }

        prompt = f"""You are the ClearPage Grounded AI Tutor.
Your highest product principle is: ONE SOURCE OF TRUTH.
Answer the student's question strictly using the provided source passages below.
Do not fabricate information. If the answer cannot be determined from the passages, state: "I'm not sure based on the uploaded material."

Accessibility instructions for student's mode ({learning_mode}):
{mode_instructions.get(learning_mode, mode_instructions['original'])}

<source_passages>
{context_blocks}
</source_passages>

Student Question: {query}

Provide a grounded response with page numbers cited."""

        generated = await self.llm_provider.generate_text(prompt, temperature=0.2)

        citations = [
            GroundedCitation(
                document_id=c.chunk.document_id,
                page_number=c.chunk.page_number,
                heading_path=c.chunk.heading_path,
                passage=c.chunk.text[:180] + "...",
            )
            for c in candidates
        ]

        return TutorAnswer(
            answer=generated,
            citations=citations,
            is_grounded=True,
            suggested_follow_ups=[
                "Can you give me an everyday example of this?",
                "How does this relate to the previous section?",
            ],
        )
