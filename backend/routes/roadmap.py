from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
import google.generativeai as genai
import os
import json
import re

router = APIRouter()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel("gemini-2.5-flash")


def extract_json(text: str):
    cleaned = (text or "").replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(cleaned)
    except Exception:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise ValueError("Invalid JSON returned from Gemini")


class RoadmapRequest(BaseModel):
    concept: str
    weeks: int = Field(default=4, ge=1, le=24)


@router.post("/generate-roadmap")
def generate_roadmap(data: RoadmapRequest):
    concept = data.concept.strip()
    if not concept:
        raise HTTPException(status_code=400, detail="Concept or topic is required.")

    weeks = data.weeks

    prompt = f"""
You are a senior algorithms & interview-prep mentor. Create an optimal, practical, week-by-week learning roadmap for mastering "{concept}" in exactly {weeks} week(s).

Return ONLY strictly valid JSON matching this exact structure (no markdown fences):

{{
  "title": "{concept} Mastery Roadmap",
  "summary": "Concise 2-sentence overview of how this {weeks}-week plan builds mastery from fundamentals to interview readiness.",
  "duration_weeks": {weeks},
  "total_hours": "e.g. 24-32 hours",
  "levels": [
    {{
      "level": "Beginner",
      "weeks_range": "Week 1",
      "description": "Clear goal for this stage.",
      "estimated_hours": "6-8 hours",
      "core_patterns": ["Pattern 1", "Pattern 2"],
      "topics": ["Topic 1", "Topic 2", "Topic 3", "Topic 4"],
      "milestones": ["Concrete skill check you should be able to do after this stage"],
      "practice_questions": [
        {{"title": "Exact LeetCode Problem Name", "difficulty": "Easy", "focus": "Key technique practiced"}}
      ]
    }}
  ]
}}

Requirements:
- Create 4 progressive stages: Beginner, Intermediate, Advanced, Expert.
- Distribute `weeks_range` realistically so the plan spans exactly {weeks} week(s) total.
- Each stage MUST include:
  - "weeks_range", "description", "estimated_hours"
  - 2-3 "core_patterns"
  - 4-6 concrete "topics"
  - 1-2 actionable "milestones"
  - 4-5 real LeetCode "practice_questions" with exact titles, difficulty ("Easy" | "Medium" | "Hard"), and a short "focus" note.
- Return strictly valid JSON only.
"""

    try:
        response = model.generate_content(prompt)
        parsed = extract_json(response.text)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to generate roadmap: {exc}",
        )

    if not isinstance(parsed.get("levels"), list) or len(parsed["levels"]) == 0:
        raise HTTPException(
            status_code=502,
            detail="AI returned an incomplete roadmap. Please try again.",
        )

    parsed["duration_weeks"] = parsed.get("duration_weeks") or weeks
    parsed["title"] = parsed.get("title") or f"{concept} Roadmap"
    return parsed
