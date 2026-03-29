import sqlite3
from datetime import datetime
import os
import json
from werkzeug.security import generate_password_hash, check_password_hash # type: ignore

DB_PATH = os.path.join(os.path.dirname(__file__), 'lecturemind.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db(app=None):
    conn = get_db_connection()
    c = conn.cursor()
    
    # Create Users Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create Lectures Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS lectures (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            audio_path TEXT NOT NULL,
            duration INTEGER, -- in seconds
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Create StudyKits Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS study_kits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            lecture_id INTEGER NOT NULL,
            transcript TEXT,
            summary TEXT,
            key_points TEXT, -- Stored as JSON string
            flashcards TEXT, -- Stored as JSON string
            quiz TEXT,       -- Stored as JSON string
            vocabulary TEXT, -- Stored as JSON string
            highlighted_sentences TEXT, -- Stored as JSON string
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (lecture_id) REFERENCES lectures (id)
        )
    ''')
    
    conn.commit()
    conn.close()

# User Operations
def create_user(name, email, password):
    conn = get_db_connection()
    c = conn.cursor()
    pwd_hash = generate_password_hash(password)
    try:
        c.execute('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', (name, email, pwd_hash))
        conn.commit()
        user_id = c.lastrowid
        return get_user_by_id(user_id)
    except sqlite3.IntegrityError:
        return None # Email exists
    finally:
        conn.close()

def get_user_by_email(email):
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    conn.close()
    return dict(user) if user else None

def get_user_by_id(user_id):
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    return dict(user) if user else None

def update_user_profile(user_id, name, password_hash=None):
    conn = get_db_connection()
    c = conn.cursor()
    try:
        if password_hash:
            c.execute('UPDATE users SET name = ?, password_hash = ? WHERE id = ?', (name, password_hash, user_id))
        else:
            c.execute('UPDATE users SET name = ? WHERE id = ?', (name, user_id))
        conn.commit()
        return True
    except Exception as e:
        print(f"Update Profile Error: {e}")
        return False
    finally:
        conn.close()

# Lecture and Study Kit Operations
def create_lecture(user_id, title, audio_path, duration=0):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('INSERT INTO lectures (user_id, title, audio_path, duration) VALUES (?, ?, ?, ?)', 
              (user_id, title, audio_path, duration))
    conn.commit()
    lecture_id = c.lastrowid
    conn.close()
    return lecture_id

def create_study_kit(lecture_id, transcript, summary, key_points, flashcards, quiz, vocabulary=None, highlighted_sentences=None):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('''
        INSERT INTO study_kits (lecture_id, transcript, summary, key_points, flashcards, quiz, vocabulary, highlighted_sentences)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        lecture_id, 
        transcript, 
        summary, 
        json.dumps(key_points) if key_points else '[]', 
        json.dumps(flashcards) if flashcards else '[]', 
        json.dumps(quiz) if quiz else '[]',
        json.dumps(vocabulary) if vocabulary else '[]',
        json.dumps(highlighted_sentences) if highlighted_sentences else '[]'
    ))
    conn.commit()
    kit_id = c.lastrowid
    conn.close()
    return kit_id

def get_user_history(user_id):
    """Returns a list of all lectures processed by the user along with a snippet of the summary."""
    conn = get_db_connection()
    # Join lectures and study_kits so we get the summary back
    rows = conn.execute('''
        SELECT l.id as lecture_id, l.title, l.duration, l.created_at, s.id as kit_id, s.summary
        FROM lectures l
        LEFT JOIN study_kits s ON l.id = s.lecture_id
        WHERE l.user_id = ?
        ORDER BY l.created_at DESC
    ''', (user_id,)).fetchall()
    conn.close()
    
    # Optional logic: could pass the ISO 8601 string, but to keep it simple we'll just return the dict representation
    return [dict(row) for row in rows]

def get_study_kit(lecture_id, user_id):
    """Retrieve full details of a specific lecture/study kit, ensuring it belongs to the user."""
    conn = get_db_connection()
    row = conn.execute('''
        SELECT l.title, l.audio_path, l.duration, l.created_at, 
               s.transcript, s.summary, s.key_points, s.flashcards, s.quiz, s.vocabulary, s.highlighted_sentences
        FROM lectures l
        JOIN study_kits s ON l.id = s.lecture_id
        WHERE l.id = ? AND l.user_id = ?
    ''', (lecture_id, user_id)).fetchone()
    conn.close()
    
    if not row:
        return None
        
    import typing
    data: typing.Dict[str, typing.Any] = dict(row)
    # Deserialize JSON fields
    try: data['key_points'] = json.loads(data['key_points'])
    except: data['key_points'] = []
    try: data['flashcards'] = json.loads(data['flashcards'])
    except: data['flashcards'] = []
    try: data['quiz'] = json.loads(data['quiz'])
    except: data['quiz'] = []
    try: data['vocabulary'] = json.loads(data.get('vocabulary') or '[]')
    except: data['vocabulary'] = []
    try: data['highlighted_sentences'] = json.loads(data.get('highlighted_sentences') or '[]')
    except: data['highlighted_sentences'] = []
    
    return data

