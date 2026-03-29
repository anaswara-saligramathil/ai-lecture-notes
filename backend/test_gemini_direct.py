import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from gemini_module.ai_client import generate_study_material # type: ignore

def test_pipeline():
    sample_text = "This is a test transcript about machine learning and deep neural networks."
    print("--- Testing Unified Protocol ---")
    data = generate_study_material(sample_text)
    if data:
        print("\nSummary:")
        print(data.get('summary', ''))
        
        print("\nKey Points:")
        for p in data.get('key_points', []):
            print(f"- {p}")
            
        print("\nFlashcards:")
        print(data.get('flashcards', []))
        
        print("\nQuiz:")
        print(data.get('quiz', []))
        
        print("\nVocabulary:")
        print(data.get('vocabulary', []))
        
        print("\nHighlighted Sentences:")
        print(data.get('highlighted_sentences', []))
    else:
        print("Failed to generate data.")

if __name__ == "__main__":
    test_pipeline()
