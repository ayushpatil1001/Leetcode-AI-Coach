from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import google.generativeai as genai
import os
import json
import re

router = APIRouter()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel("gemini-2.5-flash")


# --------------------------------
# HELPER
# --------------------------------

def extract_json(text: str):
    cleaned = (text or "").replace("```json", "").replace("```", "").strip()

    try:
        return json.loads(cleaned)
    except Exception:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise ValueError("Invalid JSON from Gemini")


# --------------------------------
# ANALYZE
# --------------------------------

class ProblemRequest(BaseModel):
    problem: str


@router.post("/analyze-problem")
def analyze_problem(data: ProblemRequest):
    if not data.problem.strip():
        raise HTTPException(status_code=400, detail="Problem statement is required.")

    prompt = f"""
Analyze this LeetCode problem.

Problem:
{data.problem}

Return ONLY valid JSON:

{{
  "title": "",
  "difficulty": "",
  "summary": "",
  "topics": [],
  "complexity": "",
  "hints": [
    "",
    "",
    ""
  ]
}}
"""

    try:
        response = model.generate_content(prompt)
        return extract_json(response.text)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to analyze problem: {exc}",
        )


# --------------------------------
# EXPLAIN
# --------------------------------

class ExplainRequest(BaseModel):
    input: str
    language: str = "Python"


@router.post("/analyze-problem/explain")
def explain_problem(data: ExplainRequest):
    if not data.input.strip():
        raise HTTPException(status_code=400, detail="Problem statement is required.")

    language = (data.language or "Python").strip() or "Python"

    prompt = f"""
You are an expert LeetCode mentor. Analyze the problem and provide:
1. A clear direct explanation of the intuition and core algorithm.
2. A step-by-step guide.
3. Exact time and space complexity.
4. Complete, optimal, working solution code written in {language}.
5. A concise animated walkthrough storyboard ("animation_steps") of 5 to 7 frames illustrating the algorithm running on a small concrete example.

Problem:
{data.input}

Target programming language: {language}

Return ONLY strictly valid JSON matching this exact structure (no markdown fences):

{{
  "language": "{language}",
  "logic": "Direct explanation of the intuition and core algorithm behind the optimal solution.",
  "steps": [
    "Step 1: Check inputs/edge cases and initialize pointers or data structures.",
    "Step 2: Iterate or recurse through elements...",
    "Step 3: Update state or accumulate results...",
    "Step 4: Return the computed final answer."
  ],
  "complexity": {{
    "time": "O(N) - Linear time complexity because...",
    "space": "O(1) - Constant space because..."
  }},
  "solution_code": "// Complete optimal working solution in {language}",
  "animation_steps": [
    {{
      "title": "Initialize",
      "description": "Start with sample input nums = [2, 7, 11, 15], target = 9 and empty map.",
      "array": ["2", "7", "11", "15"],
      "highlight_indices": [0],
      "pointers": {{"i": 0}},
      "state": {{"target": "9", "map": "{{}}"}}
    }}
  ]
}}

Rules:
- "solution_code" MUST be written in {language}.
- "animation_steps" MUST have 5 to 7 clear frames showing the algorithm evolving on one small concrete example.
- Keep "array" items short strings (<= 8 chars each, max 8 elements). If the problem doesn't use an array, represent nodes/chars/values as short strings.
- "highlight_indices" are 0-based integer indices into "array".
- "pointers" maps short pointer names (e.g. "i", "l", "r", "mid") to integer indices in "array".
- "state" maps short variable names to concise string values.
- Return strictly valid JSON only.
"""

    try:
        response = model.generate_content(prompt)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to generate explanation: {exc}",
        )

    try:
        result = extract_json(response.text)
        result["language"] = result.get("language") or language
        if not isinstance(result.get("animation_steps"), list):
            result["animation_steps"] = []
        return result
    except Exception:
        return {
            "language": language,
            "logic": response.text,
            "steps": [
                "Step 1: Parse input",
                "Step 2: Process algorithm",
                "Step 3: Return result",
            ],
            "complexity": {
                "time": "O(N) - Linear time complexity",
                "space": "O(1) - Constant auxiliary space",
            },
            "solution_code": "",
            "animation_steps": [],
        }


# --------------------------------
# RUN CODE
# --------------------------------

class RunCodeRequest(BaseModel):
    code: str
    language: str


@router.post("/analyze-problem/run-code")
def run_code(data: RunCodeRequest):
    code = data.code.strip()

    if code == "" or code == "// Write your solution here...":
        return {
            "success": False,
            "message": "Please write some code first.",
        }

    if len(code) < 30:
        return {
            "success": False,
            "message": "Code looks incomplete.",
        }

    return {
        "success": True,
        "message": "Code submitted.",
    }
