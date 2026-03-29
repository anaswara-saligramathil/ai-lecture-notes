from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import check_password_hash, generate_password_hash
from database.models import create_user, get_user_by_email, get_user_by_id, update_user_profile

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    if not data or not data.get('name') or not data.get('email') or not data.get('password'):
        return jsonify({"error": "Missing required fields"}), 400
        
    user = create_user(data['name'], data['email'], data['password'])
    if not user:
        return jsonify({"error": "Email already exists"}), 409
        
    token = create_access_token(identity=str(user['id']))
    return jsonify({
        "status": "success",
        "message": "User registered successfully",
        "user": {
            "id": user['id'],
            "name": user['name'],
            "email": user['email']
        },
        "token": token
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({"error": "Missing required fields"}), 400
        
    user = get_user_by_email(data['email'])
    
    if user and check_password_hash(user['password_hash'], data['password']):
        token = create_access_token(identity=str(user['id']))
        return jsonify({
            "status": "success",
            "message": "Login successful",
            "user": {
                "id": user['id'],
                "name": user['name'],
                "email": user['email']
            },
            "token": token
        }), 200
        
    return jsonify({"error": "Invalid email or password"}), 401

@auth_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    return jsonify({
        "status": "success",
        "data": {
            "name": user['name'],
            "email": user['email']
        }
    }), 200

@auth_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    data = request.json
    
    name = data.get('name')
    current_password = data.get('current_password')
    new_password = data.get('new_password')
    
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    pwd_hash = None
    if new_password:
        if not current_password or not check_password_hash(user['password_hash'], current_password):
            return jsonify({"error": "Invalid current password"}), 401
        pwd_hash = generate_password_hash(new_password)
        
    success = update_user_profile(user_id, name or user['name'], pwd_hash)
    if success:
        return jsonify({"status": "success", "message": "Profile updated successfully", "name": name or user['name']})
    else:
        return jsonify({"error": "Failed to update profile"}), 500
