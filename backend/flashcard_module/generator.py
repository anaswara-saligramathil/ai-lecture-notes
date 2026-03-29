def generate_flashcards(text):
    """
    Mock logic to generate flashcards from text.
    In production: Send text chunks to an LLM like T5/BART fine-tuned on Q&A generation.
    """
    sentences = text.split('.')
    cards = []
    
    for i, sent in enumerate(sentences):
        if len(sent.strip()) > 15 and i < 5: # Just generate max 5 for the demo
            # Simplistic approach: make first half the answer, second half the question
            words = sent.strip().split()
            mid = len(words) // 2
            
            q = "What is related to: " + ' '.join(words[:mid]) + "?"
            a = ' '.join(words[mid:])
            
            cards.append({"q": q, "a": a})
            
    return cards
