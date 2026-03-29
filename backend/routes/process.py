import os
from flask import Blueprint, request, jsonify, current_app # type: ignore
from werkzeug.utils import secure_filename # type: ignore
from speech_module.transcriber import transcribe_audio # type: ignore
from nlp_module.processor import clean_transcript, summarize_text as mock_summarize, extract_key_points as mock_keypoints # type: ignore
from flashcard_module.generator import generate_flashcards as mock_flashcards # type: ignore
from quiz_module.generator import generate_quiz as mock_quiz # type: ignore
from gemini_module.ai_client import generate_study_material # type: ignore
from flask_jwt_extended import jwt_required, get_jwt_identity # type: ignore
from database.models import create_lecture, create_study_kit # type: ignore
import json

process_bp = Blueprint('process', __name__)
ALLOWED_EXTENSIONS = {'mp3', 'wav', 'm4a', 'webm', 'ogg', 'mp4', 'aac', 'flac'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@process_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_audio():
    user_id = get_jwt_identity()
    if 'audio' not in request.files:
        return jsonify({"error": "No audio file provided"}), 400
        
    file = request.files['audio']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file and allowed_file(file.filename or ""):
        filename = secure_filename(file.filename or "")
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        try:
            # 1. Pipeline: Transcribe
            file_size = os.path.getsize(filepath)
            print(f"DEBUG: Beginning transcription of {filepath} (Size: {file_size} bytes)")
            
            transcript_data = transcribe_audio(filepath)
            print(f"DEBUG: Transcription result: {transcript_data}")
            
            transcript_text = transcript_data['text'] if transcript_data else "[No transcript generated]"
            print(f"DEBUG: Transcription complete. Text length: {len(transcript_text)} characters.")

            # 2. Pipeline: Clean
            cleaned_text = clean_transcript(transcript_text)
            print("Cleaning complete. Extracting summary and key points...")

            # 3. Pipeline: Generate Study Kit (Unified Pass)
            if not cleaned_text or len(cleaned_text.strip()) < 10:
                print("Warning: Transcript is too short or empty. AI generation skipped.")
                study_kit = {}
            else:
                study_kit = generate_study_material(cleaned_text)

            summary = study_kit.get('summary', "Summary not available.")
            key_points = study_kit.get('key_points', [])
            flashcards = study_kit.get('flashcards', [])
            quiz = study_kit.get('quiz', [])
            vocabulary = study_kit.get('vocabulary', [])
            highlighted_sentences = study_kit.get('highlighted_sentences', [])

            # 4. Save to DB
            lecture_title = filename if filename else "Untitled Lecture"
            lecture_id = create_lecture(user_id, lecture_title, "processed", duration=0)
            
            # Note: models.create_study_kit signature needs to match
            create_study_kit(lecture_id, cleaned_text, summary, key_points, flashcards, quiz, vocabulary, highlighted_sentences)
            print(f"Study kit saved to DB with ID: {lecture_id}")
            
            # Cleanup File
            if os.path.exists(filepath):
                os.remove(filepath)

            return jsonify({
                "status": "success",
                "data": {
                    "lecture_id": lecture_id,
                    "transcript": cleaned_text,
                    "summary": summary,
                    "key_points": key_points,
                    "flashcards": flashcards,
                    "quiz": quiz,
                    "vocabulary": vocabulary,
                    "highlighted_sentences": highlighted_sentences
                }
            })

        except Exception as e:
            if os.path.exists(filepath):
                os.remove(filepath)
            print(f"Server processing error: {e}")
            return jsonify({"error": str(e)}), 500

    return jsonify({"error": "File type not allowed"}), 400
