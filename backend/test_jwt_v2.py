import requests
import json

BASE_URL = "http://127.0.0.1:5000/api"

def test_auth_and_history():
    # 1. Register/Login to get a token
    print("Attempting to login...")
    login_data = {
        "email": "test@example.com",
        "password": "password123"
    }
    
    # Try login first, if fails try register
    response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    if response.status_code != 200:
        print("Login failed, attempting register...")
        register_data = {
            "name": "Test User",
            "email": "test@example.com",
            "password": "password123"
        }
        response = requests.post(f"{BASE_URL}/auth/register", json=register_data)
        
    if response.status_code not in [200, 201]:
        print(f"Auth failed: {response.status_code} - {response.text}")
        return

    token = response.json().get("token")
    print(f"Auth successful, token received.")

    # 2. Test History endpoint
    print("Testing /api/history...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/history", headers=headers)
    
    print(f"History Response Status: {response.status_code}")
    print(f"History Response Data: {json.dumps(response.json(), indent=2)}")
    
    if response.status_code == 200:
        print("SUCCESS: History endpoint is working correctly.")
    else:
        print(f"FAILED: History endpoint returned {response.status_code}")

if __name__ == "__main__":
    test_auth_and_history()
