import os
from faster_whisper import WhisperModel

# Base model is loaded for performance, can be scaled to 'large' in production
# Since downloading models takes a while, we will wrap in a function
model = None

def get_model():
    global model
    if model is None:
        print("Loading Faster-Whisper Model...")
        # Using base model with int8 quantization for speed on CPU
        model = WhisperModel("base", device="cpu", compute_type="int8")
    return model

def transcribe_audio(file_path):
    """
    Transcribes the audio file using faster-whisper model.
    """
    try:
        model = get_model()
        # transcribe() returns an iterator
        segments, info = model.transcribe(file_path, beam_size=5, word_timestamps=True)
        
        segments = list(segments)  # The transcription is actually run here
        full_text = "".join([segment.text for segment in segments]).strip()
        
        # Mapping faster-whisper segments to the expected format if needed
        formatted_segments = [
            {"start": s.start, "end": s.end, "text": s.text} for s in segments
        ]
        
        # If no text was transcribed, it might be silence or a very short beep
        if not full_text:
            print(f"DEBUG: Transcription returned no text for {file_path}. Returning fallback.")
            return {"text": "[Silent or unclear audio]", "segments": []}
            
        return {"text": full_text, "segments": formatted_segments}
    except Exception as e:
        print(f"Error in transcription: {e}")
        return {"text": "[Error during transcription]", "segments": []}
