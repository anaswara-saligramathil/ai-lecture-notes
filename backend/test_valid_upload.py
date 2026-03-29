import wave
import struct
import math
import requests
import sys
import os
import time

# Add current directory to sys.path to resolve local module imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

BASE_URL = "http://127.0.0.1:5000/api"

def create_beep_wav(filename, duration_seconds=1, freq=440.0, sample_rate=44100):
    num_samples = int(duration_seconds * sample_rate)
    with wave.open(filename, 'w') as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        for i in range(num_samples):
            value = int(32767.0 * math.sin(2.0 * math.pi * freq * i / sample_rate))
            data = struct.pack('<h', value)
            wav_file.writeframesraw(data)

def test_pipeline():
    # 1. Create valid audio file
    audio_file = 'real_beep.wav'
    print(f"--- Step 1: Creating test audio '{audio_file}' ---")
    create_beep_wav(audio_file)

    # 2. Test transcription module directly (Offline check)
    from speech_module.transcriber import transcribe_audio
    print("\n--- Step 2: Testing transcribe_audio module locally ---")
    res = transcribe_audio(audio_file)
    if res:
        print("Whisper Result success!")
    else:
        print("Whisper Result failed.")
        return

    # 3. Register/Login to get Token
    print("\n--- Step 3: Authenticating with Flask Server ---")
    test_user = {
        "name": "Test User",
        "email": f"test_{int(time.time())}@example.com",
        "password": "password123"
    }
    
    try:
        # Try to register
        print(f"Registering user: {test_user['email']}...")
        reg_resp = requests.post(f"{BASE_URL}/auth/register", json=test_user)
        if reg_resp.status_code in [201, 409]:
            # Login to get token
            print("Logging in...")
            login_resp = requests.post(f"{BASE_URL}/auth/login", json={
                "email": test_user['email'],
                "password": test_user['password']
            })
            if login_resp.status_code == 200:
                token = login_resp.json().get('token')
                print("Authentication successful!")
            else:
                print(f"Login failed: {login_resp.text}")
                return
        else:
            print(f"Registration failed: {reg_resp.text}")
            return
    except Exception as e:
        print(f"Could not connect to server for authentication: {e}")
        print("Tip: Make sure 'python backend/app.py' is running in another terminal.")
        return

    # 4. Test Flask Upload Route with Authentication
    print("\n--- Step 4: Testing /api/process/upload ---")
    headers = {"Authorization": f"Bearer {token}"}
    with open(audio_file, "rb") as f:
        files = {"audio": (audio_file, f, "audio/wav")}
        try:
            resp = requests.post(f"{BASE_URL}/process/upload", headers=headers, files=files)
            print("Status Code:", resp.status_code)
            if resp.status_code == 200:
                print("Upload and Processing Successful!")
                # print("Response Data:", resp.json())
            else:
                print("Upload Failed!")
                print("Response:", resp.text)
        except Exception as e:
            print("Failed to reach server during upload:", e)

if __name__ == "__main__":
    test_pipeline()
