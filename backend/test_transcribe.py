from speech_module.transcriber import transcribe_audio

print("Testing transcribe...")
try:
    res = transcribe_audio("dummy.wav")
    print("Result:", res)
except Exception as e:
    import traceback
    traceback.print_exc()
