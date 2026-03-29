import os
import json
import google.generativeai as genai # type: ignore
from dotenv import load_dotenv # type: ignore
import typing

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env'))

# Initialize Gemini Client if key exists
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
model: typing.Any = None

if GEMINI_API_KEY:
    try:
        genai.configure(api_key=GEMINI_API_KEY) # pyright: ignore[reportPrivateImportUsage]
        # Using gemini-flash-latest for best compatibility
        model = genai.GenerativeModel('gemini-flash-latest') # pyright: ignore[reportPrivateImportUsage]
        print("Gemini model initialized successfully with gemini-flash-latest.")
    except Exception as e:
        print(f"Error initializing Gemini: {e}")

def _extract_full_json(text):
    """Fallback helper to extract JSON dictionary."""
    try:
        start = text.find('{')
        end = text.rfind('}') + 1
        if start != -1 and end != 0:
            return json.loads(text[start:end])
        return {}
    except Exception as e:
        print(f"JSON extract error: {e}")
        return {}

def generate_study_material(text: str) -> typing.Dict[str, typing.Any]:
    """Generates a comprehensive study kit consisting of summary, key points, flashcards, quiz, vocabulary, and highlights in a single pass."""
    if not model or not text: return {}
    
    prompt = f"""
    You are an elite, postgraduate academic processor.
    Your task is to analyze the following lecture transcript and extract a comprehensive study kit.
    
    You MUST output valid, parsable JSON ONLY. Do not include markdown formatting like ```json or trailing text.
    
    Adhere strictly to this JSON schema:
    {{
      "summary": "String: 3-5 sentence executive summary.",
      "key_points": ["String", "String", "String", "String", "String"],
      "flashcards": [{{ "q": "Question", "a": "Answer" }}],
      "quiz": [
        {{ 
          "type": "MCQ", 
          "question": "Question text", 
          "options": ["A", "B", "C", "D"], 
          "answer": 0, 
          "difficulty": "Easy", 
          "explanation": "Short explanation of correct answer" 
        }}
      ],
      "vocabulary": [{{ "term": "Term", "meaning": "Contextual definition" }}],
      "highlighted_sentences": ["Exact verbatim sentence 1 from text"]
    }}
    
    QUIZ GENERATION RULES:
    1. You MUST generate between 7 to 10 quiz questions.
    2. Mix difficulties: Easy, Medium, Hard.
    3. Include both standard Multiple Choice (4 options) and True/False questions (2 options).
    4. ALL questions must be derived EXCLUSIVELY from the provided transcript.
    
    Here is the transcript:
    \"\"\"
    {text}
    \"\"\"
    """
    
    try:
        response = model.generate_content(prompt) # type: ignore
        clean_json = response.text.replace('```json', '').replace('```', '').strip()
        return json.loads(clean_json)
    except Exception as e:
        print(f"Error generating unified study kit: {e}")
        try:
            return _extract_full_json(response.text) # type: ignore
        except:
            return {}
