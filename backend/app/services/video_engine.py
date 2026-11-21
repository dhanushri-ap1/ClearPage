import uuid
from typing import Literal
from pydantic import BaseModel
from app.services.ai.factory import AIServiceFactory


class VideoScene(BaseModel):
    scene_number: int
    title: str
    narration_script: str
    on_screen_bullets: list[str]
    svg_illustration: str  # Programmatic SVG for rendering slides
    duration_seconds: int = 15


class VideoProject(BaseModel):
    video_id: str
    document_id: str
    title: str
    style: str
    target_duration: str
    scenes: list[VideoScene]
    total_duration_seconds: int
    status: Literal["QUEUED", "GENERATING_SCRIPT", "GENERATING_SCENES", "COMPLETED", "FAILED"] = "COMPLETED"
    transcript: str
    player_url: str


class VideoGenerationEngine:
    def __init__(self):
        self.llm = AIServiceFactory.get_llm_provider()

    async def create_explainer_video(
        self,
        document_id: str,
        topic_title: str,
        source_text: str,
        style: str = "narrated_slides",
        duration: str = "1-3_minutes",
    ) -> VideoProject:
        video_id = f"vid_{uuid.uuid4().hex[:10]}"

        prompt = f"""You are the ClearPage Educational Video Storyboard Generator.
Create a grounded educational explainer video storyboard based on this source text:
<source>
{source_text}
</source>

Video Style: {style}
Target Duration: {duration}

Create 3 distinct scenes.
For each scene provide:
- Title
- Narration script (clear, educational, engaging)
- 3 short on-screen bullet points
- Estimated duration in seconds (around 15-20s per scene)

Return JSON:
{{
  "scenes": [
    {{
      "scene_number": 1,
      "title": "Introduction to ...",
      "narration_script": "...",
      "on_screen_bullets": ["Point 1", "Point 2", "Point 3"],
      "duration_seconds": 15
    }}
  ]
}}"""
        try:
            class SceneItem(BaseModel):
                scene_number: int
                title: str
                narration_script: str
                on_screen_bullets: list[str]
                duration_seconds: int = 15

            class StoryboardResponse(BaseModel):
                scenes: list[SceneItem]

            res = await self.llm.generate_structured(prompt, StoryboardResponse)
            raw_scenes = res.scenes
        except Exception:
            raw_scenes = [
                VideoScene(
                    scene_number=1,
                    title=f"Introduction to {topic_title}",
                    narration_script=f"Welcome to this ClearPage explainer on {topic_title}. Today we'll explore key concepts grounded in your source material.",
                    on_screen_bullets=["Core Concept", "Key Definitions", "Practical Context"],
                    svg_illustration="",
                    duration_seconds=15,
                ),
                VideoScene(
                    scene_number=2,
                    title="Detailed Exploration",
                    narration_script=source_text[:250],
                    on_screen_bullets=["Main Process", "Crucial Relationships", "Core Functions"],
                    svg_illustration="",
                    duration_seconds=20,
                ),
            ]

        # Generate lightweight programmatic SVG graphic for each scene
        final_scenes: list[VideoScene] = []
        full_transcript = []
        total_time = 0

        for s in raw_scenes:
            svg = f"""<svg width="600" height="350" viewBox="0 0 600 350" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="350" rx="16" fill="#0f172a"/>
  <rect x="30" y="30" width="540" height="4" fill="#3b82f6"/>
  <text x="40" y="70" font-family="sans-serif" font-size="22" font-weight="bold" fill="#f8fafc">{s.title}</text>
  <g transform="translate(40, 110)">
    {''.join([f'<circle cx="10" cy="{i*45 + 15}" r="5" fill="#38bdf8"/><text x="30" y="{i*45 + 20}" font-family="sans-serif" font-size="16" fill="#cbd5e1">{b}</text>' for i, b in enumerate(s.on_screen_bullets)])}
  </g>
</svg>"""
            final_scenes.append(
                VideoScene(
                    scene_number=s.scene_number,
                    title=s.title,
                    narration_script=s.narration_script,
                    on_screen_bullets=s.on_screen_bullets,
                    svg_illustration=svg,
                    duration_seconds=s.duration_seconds,
                )
            )
            full_transcript.append(f"[{s.title}]\n{s.narration_script}")
            total_time += s.duration_seconds

        return VideoProject(
            video_id=video_id,
            document_id=document_id,
            title=topic_title,
            style=style,
            target_duration=duration,
            scenes=final_scenes,
            total_duration_seconds=total_time,
            status="COMPLETED",
            transcript="\n\n".join(full_transcript),
            player_url=f"/api/v1/videos/{video_id}/player",
        )
