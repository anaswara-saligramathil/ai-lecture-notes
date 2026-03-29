# LectureMind - AI Lecture Notes & Study Assistant 🎓

A comprehensive full-stack application that transforms lecture audio into structured study kits using Artificial Intelligence.

## Features
- **Speech-to-Text**: Utilizing OpenAI Whisper for accurate live audio transcription.
- **Smart Summarization**: NLP-based text cleaning and executive summary generation.
- **Knowledge Extraction**: Key point identification and definition lookups.
- **Study Tools**: Auto-generated Flashcards and Quizzes from transcripts.
- **Export Options**: Download generated materials as PDF.
- **Authentication**: JWT secured user login and dashboard histories.

## Tech Stack
- **Frontend**: React.js, Vite, React Router, Lucide Icons, Vanilla CSS (Glassmorphism).
- **Backend**: Python, Flask, SQLite.
- **AI/ML**: OpenAI Whisper, Transformers, spaCy, NLTK, ReportLab.

## Setup Instructions

### Backend Setup
1. Open terminal and navigate to the `backend` directory.
2. Create a virtual environment: `python -m venv venv`
3. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`
4. Install requirements: `pip install -r requirements.txt`
5. Run the server: `flask run` (Runs on port 5000)

### Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory.
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev` (Runs on port 5173)

Enjoy studying smarter with AI! 🚀
