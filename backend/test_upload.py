import requests

with open("dummy.wav", "w") as f:
    f.write("dummy audio content")

with open("dummy.wav", "rb") as f:
    files = {"audio": ("dummy.wav", f, "audio/wav")}
    try:
        print("Sending POST request to /api/process/upload...")
        resp = requests.post("http://127.0.0.1:5000/api/process/upload", files=files)
        print("Status Code:", resp.status_code)
        print("Response JSON:", resp.text)
    except Exception as e:
        print("Failed to reach server:", e)
