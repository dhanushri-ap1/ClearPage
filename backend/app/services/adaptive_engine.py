from typing import Literal
from pydantic import BaseModel
from app.services.ai.factory import AIServiceFactory
from app.services.faithfulness import FaithfulnessReport, FaithfulnessVerifier


class GlossaryItem(BaseModel):
    term: str
    definition: str
    example: str


class DyslexiaExperience(BaseModel):
    adapted_text: str
    bullet_summary: list[str] = []
    glossary: list[GlossaryItem] = []
    reading_ruler_enabled: bool = True
    font_family: str = "Lexend"


class ADHDCheckin(BaseModel):
    question: str
    options: list[str]
    correct_option_index: int
    explanation: str


class ADHDChunk(BaseModel):
    chunk_index: int
    target_goal: str
    core_concept: str
    explanation: str
    concrete_example: str
    estimated_minutes: int = 3
    checkpoint: ADHDCheckin


class ADHDExperience(BaseModel):
    total_chunks: int
    chunks: list[ADHDChunk]
    focus_timer_seconds: int = 180


class DiagramDescription(BaseModel):
    figure_id: str
    step_by_step_narrative: str
    important_labels: list[str]


class LowVisionExperience(BaseModel):
    verbalized_text: str
    contrast_theme: str = "yellow-on-black"
    scalable_font_size: str = "24px"
    diagram_descriptions: list[DiagramDescription] = []
    audio_read_aloud_ready: bool = True


class AdaptiveResult(BaseModel):
    original_text: str
    mode: str
    dyslexia: DyslexiaExperience | None = None
    adhd: ADHDExperience | None = None
    low_vision: LowVisionExperience | None = None
    faithfulness: FaithfulnessReport


class AdaptiveEngine:
    def __init__(self):
        self.llm = AIServiceFactory.get_llm_provider()
        self.verifier = FaithfulnessVerifier()

    async def adapt_content(
        self,
        source_text: str,
        mode: Literal["dyslexia", "adhd", "low_vision", "combined"] = "dyslexia",
    ) -> AdaptiveResult:
        dyslexia_data = None
        adhd_data = None
        low_vision_data = None
        adapted_text_to_verify = source_text

        # 1. Dyslexia transformation
        if mode in ("dyslexia", "combined"):
            dys_prompt = f"""Rewrite the following educational passage for a student with dyslexia.
Rules:
- Break long complex sentences into shorter, clear sentences.
- Retain all technical terms, formulas, and numbers.
- Provide a 3-bullet summary.
- Identify 2-3 difficult terms and provide short simple definitions.
<source>
{source_text}
</source>

Output format JSON:
{{
  "adapted_text": "...",
  "bullet_summary": ["...", "..."],
  "glossary": [
    {{"term": "...", "definition": "...", "example": "..."}}
  ]
}}"""
            try:
                class DysResponse(BaseModel):
                    adapted_text: str
                    bullet_summary: list[str]
                    glossary: list[GlossaryItem]

                res = await self.llm.generate_structured(dys_prompt, DysResponse)
                dyslexia_data = DyslexiaExperience(
                    adapted_text=res.adapted_text,
                    bullet_summary=res.bullet_summary,
                    glossary=res.glossary,
                )
                adapted_text_to_verify = res.adapted_text
            except Exception:
                dyslexia_data = DyslexiaExperience(
                    adapted_text=source_text,
                    bullet_summary=["Core concepts preserved from source material."],
                    glossary=[],
                )

        # 2. ADHD transformation
        if mode in ("adhd", "combined"):
            adhd_prompt = f"""Transform this educational text into 2 focused 3-minute learning modules for a student with ADHD.
Rules:
- 1 clear goal per module.
- 1 focused concept.
- 1 concrete real-world example.
- 1 multiple choice checkpoint question.
<source>
{source_text}
</source>

Output format JSON:
{{
  "chunks": [
    {{
      "chunk_index": 1,
      "target_goal": "Understand ...",
      "core_concept": "...",
      "explanation": "...",
      "concrete_example": "...",
      "estimated_minutes": 3,
      "checkpoint": {{
        "question": "...",
        "options": ["A", "B", "C", "D"],
        "correct_option_index": 0,
        "explanation": "..."
      }}
    }}
  ]
}}"""
            try:
                class ADHDResponse(BaseModel):
                    chunks: list[ADHDChunk]

                res = await self.llm.generate_structured(adhd_prompt, ADHDResponse)
                adhd_data = ADHDExperience(
                    total_chunks=len(res.chunks),
                    chunks=res.chunks,
                )
                if not dyslexia_data:
                    adapted_text_to_verify = " ".join([c.explanation for c in res.chunks])
            except Exception:
                adhd_data = ADHDExperience(
                    total_chunks=1,
                    chunks=[
                        ADHDChunk(
                            chunk_index=1,
                            target_goal="Understand main concept",
                            core_concept="Core Lesson",
                            explanation=source_text,
                            concrete_example="Real world application",
                            checkpoint=ADHDCheckin(
                                question="What is the main topic?",
                                options=["Topic A", "Topic B", "Topic C", "Topic D"],
                                correct_option_index=0,
                                explanation="Based on the source text.",
                            ),
                        )
                    ],
                )

        # 3. Low Vision transformation
        if mode in ("low_vision", "combined"):
            low_vision_prompt = f"""Verbalize this text for low-vision perception and screen reading.
- Fully describe any visual tables or sequences in clear language.
- Expand unexplained abbreviations.
<source>
{source_text}
</source>"""
            try:
                verbalized = await self.llm.generate_text(low_vision_prompt)
            except Exception:
                verbalized = source_text

            low_vision_data = LowVisionExperience(
                verbalized_text=verbalized,
                diagram_descriptions=[],
            )

        # 4. Verify Faithfulness
        report = await self.verifier.verify_adaptation(source_text, adapted_text_to_verify)

        return AdaptiveResult(
            original_text=source_text,
            mode=mode,
            dyslexia=dyslexia_data,
            adhd=adhd_data,
            low_vision=low_vision_data,
            faithfulness=report,
        )
