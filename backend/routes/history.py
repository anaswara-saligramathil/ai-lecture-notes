from flask import Blueprint, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from database.models import get_user_history, get_study_kit
from pdf_generator.export import create_study_kit_pdf
import os
import tempfile

history_bp = Blueprint('history', __name__)

@history_bp.route('', methods=['GET'])
@jwt_required()
def get_all_history():
    user_id = int(get_jwt_identity())
    print(f"DEBUG: Fetching history for user_id={user_id}")
    try:
        history = get_user_history(user_id)
        print(f"DEBUG: Found {len(history)} records")
        return jsonify({
            "status": "success",
            "data": history
        }), 200
    except Exception as e:
        print(f"Error fetching history: {e}")
        return jsonify({"error": "Failed to fetch history"}), 500

@history_bp.route('/<int:lecture_id>', methods=['GET'])
@jwt_required()
def get_single_history(lecture_id):
    user_id = int(get_jwt_identity())
    try:
        kit_data = get_study_kit(lecture_id, user_id)
        if not kit_data:
            return jsonify({"error": "Study kit not found"}), 404
            
        return jsonify({
            "status": "success",
            "data": kit_data
        }), 200
    except Exception as e:
        print(f"Error fetching study kit: {e}")
        return jsonify({"error": "Failed to fetch study kit"}), 500
@history_bp.route('/<int:lecture_id>/export', methods=['GET'])
@jwt_required()
def export_history_pdf(lecture_id):
    user_id = int(get_jwt_identity())
    try:
        kit_data = get_study_kit(lecture_id, user_id)
        if not kit_data:
            return jsonify({"error": "Study kit not found"}), 404
            
        # Prepare data for PDF
        pdf_data = {
            "title": kit_data.get('title', 'Lecture Notes'),
            "summary": kit_data.get('summary', 'No summary available.'),
            "key_points": kit_data.get('key_points', []),
            "transcript": kit_data.get('transcript', 'No transcript available.'),
            "flashcards": kit_data.get('flashcards', []),
            "quiz": kit_data.get('quiz', []),
            "vocabulary": kit_data.get('vocabulary', [])
        }
        
        # Create a temporary file for the PDF
        fd, path = tempfile.mkstemp(suffix='.pdf')
        try:
            success = create_study_kit_pdf(pdf_data, path)
            if success:
                return send_file(path, as_attachment=True, download_name=f"{pdf_data['title'].replace(' ', '_')}_StudyKit.pdf")
            else:
                return jsonify({"error": "Failed to generate PDF"}), 500
        finally:
            # We don't remove the file here because send_file needs it. 
            # Flask can handle this but a better way is to use a cleanup listener if needed.
            # For now, Simple is better.
            os.close(fd)
            
    except Exception as e:
        print(f"Error exporting PDF: {e}")
        return jsonify({"error": "Failed to export PDF"}), 500
