import random

def generate_quiz(text):
    """
    Generates Multiple Choice Questions based on text.
    In production: Uses an LLM to generate plausible distractors.
    """
    sentences = text.split('.')
    quiz = []
    
    valid_sentences = [s.strip() for s in sentences if len(s.strip()) > 30]
    
    for i in range(min(3, len(valid_sentences))): # Generate 3 MCQs
        sent = valid_sentences[i]
        words = sent.split()
        if len(words) < 5: continue
            
        # Pick a random long word to be the answer
        answer_candidate = max(words, key=len)
        
        # Blank out the word to form the question
        question = sent.replace(answer_candidate, "_____") + "?"
        
        # Generate some dummy options
        options = [
            answer_candidate,
            "Apple",
            "Database",
            "Algorithm"
        ]
        random.shuffle(options)
        answer_index = options.index(answer_candidate)
        
        quiz.append({
            "type": "MCQ",
            "question": question,
            "options": options,
            "answer": answer_index
        })
        
    return quiz
