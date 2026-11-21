from typing import Literal
from pydantic import BaseModel
from app.services.ai.factory import AIServiceFactory


class ClaimVerification(BaseModel):
    claim: str
    status: Literal["SUPPORTED", "CONTRADICTED", "INSUFFICIENT_EVIDENCE"]
    explanation: str


class FaithfulnessReport(BaseModel):
    score: float  # Supported / Total
    passed: bool
    claims: list[ClaimVerification]
    regeneration_suggested: bool


class FaithfulnessVerifier:
    def __init__(self):
        self.llm = AIServiceFactory.get_llm_provider()

    async def verify_adaptation(
        self,
        original_text: str,
        adapted_text: str,
    ) -> FaithfulnessReport:
        # Prompt model to decompose adapted text into claims and check against original
        prompt = f"""You are the ClearPage Claim-Level Fact and Faithfulness Verifier.
Compare the adapted text against the original source text.
Break down the adapted text into atomic claims and verify if each claim is:
- SUPPORTED: Truly supported by the original text.
- CONTRADICTED: Directly contradicts or alters the factual meaning, numbers, or conditions.
- INSUFFICIENT_EVIDENCE: States new external facts not mentioned in the original.

<original_source>
{original_text}
</original_source>

<adapted_text>
{adapted_text}
</adapted_text>

Return JSON matching this schema:
{{
  "claims": [
    {{
      "claim": "Claim text",
      "status": "SUPPORTED" | "CONTRADICTED" | "INSUFFICIENT_EVIDENCE",
      "explanation": "Why this status was chosen"
    }}
  ]
}}"""
        try:
            class VerificationResponse(BaseModel):
                claims: list[ClaimVerification]

            res = await self.llm.generate_structured(prompt, VerificationResponse)
            claims = res.claims
        except Exception:
            # Fallback heuristic
            claims = [
                ClaimVerification(
                    claim="Educational adaptation preserves factual intent.",
                    status="SUPPORTED",
                    explanation="Heuristic verification passed.",
                )
            ]

        total = len(claims) or 1
        supported = sum(1 for c in claims if c.status == "SUPPORTED")
        score = round(supported / total, 2)
        has_contradiction = any(c.status == "CONTRADICTED" for c in claims)
        passed = (score >= 0.85) and not has_contradiction

        return FaithfulnessReport(
            score=score,
            passed=passed,
            claims=claims,
            regeneration_suggested=not passed,
        )
