import re

def clean_transcript(text):
    """
    Basic text cleaning to remove repetitive or filler words.
    In a full production environment, this would use spaCy/CoreNLP.
    """
    # Remove excessive whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    
    # Remove common filler words (simplified example)
    fillers = [r'\bum\b', r'\buh\b', r'\blike\b', r'\byou know\b']
    for filler in fillers:
        text = re.sub(filler, '', text, flags=re.IGNORECASE)
        
    return text.strip()

def summarize_text(text):
    """
    Mock implementation of a complex summarizer.
    In production: Uses HuggingFace Transformers Pipeline.
    """
    # Simply slice for the demo
    sentences = text.split('.')
    if len(sentences) > 3:
        return '. '.join(sentences[:3]) + '.'
    return text

def extract_key_points(text):
    """
    Mock implementation of Keyword extraction.
    In production: Uses KeyBERT or TF-IDF.
    """
    words = set(re.findall(r'\b\w+\b', text.lower()))
    stopwords = {"the", "a", "an", "is", "of", "and", "to", "in", "it", "with", "this", "that"}
    keywords = list(words - stopwords)[:5] # Just picking 5 random words for demo
    
    return [
        f"Key concept: {kw.capitalize()}" for kw in keywords
    ]
