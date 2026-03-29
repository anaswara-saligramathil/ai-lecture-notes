import os
import sys
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv

# Ensure the current directory is in sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database.models import init_db

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configure app
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'default-longer-and-more-secure-secret-key-32chars-min')
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'uploads')
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB limit

# Ensure upload folder exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Initialize extensions
CORS(app, resources={r"/api/*": {"origins": "*"}}, expose_headers=["Content-Disposition"])
jwt = JWTManager(app)

# JWT Error Handlers for better debugging
@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    return jsonify({"error": "The token has expired", "status": "fail"}), 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    return jsonify({"error": "Signature verification failed", "status": "fail"}), 422

@jwt.unauthorized_loader
def missing_token_callback(error):
    return jsonify({"error": "Request does not contain an access token", "status": "fail"}), 401

# Initialize database
init_db(app)

# Register Blueprints
from routes.auth import auth_bp
from routes.process import process_bp
from routes.history import history_bp
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(process_bp, url_prefix='/api/process')
app.register_blueprint(history_bp, url_prefix='/api/history')

@app.route('/')
def index():
    return jsonify({"message": "LectureMind API is running", "status": "success"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
