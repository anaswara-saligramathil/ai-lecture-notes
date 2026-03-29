import React, { useState, useRef, useEffect } from 'react';
import { Mic, UploadCloud, Square, Play, Pause, FileAudio, ArrowLeft } from 'lucide-react';
import WaveSurfer from 'wavesurfer.js';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLecture } from '../context/LectureContext';

function Upload() {
    const { token } = useAuth();
    const { setCurrentLecture } = useLecture();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('upload'); // 'upload' or 'record'
    const [file, setFile] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [audioBlob, setAudioBlob] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [isWaitingForMic, setIsWaitingForMic] = useState(false);
    const mediaRecorderRef = useRef(null);
    const timerRef = useRef(null);
    const waveformRef = useRef(null);
    const wavesurferRef = useRef(null);

    // Drag and drop handlers
    const handleDragOver = (e) => e.preventDefault();
    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    // Recording Logic
    const startRecording = async () => {
        setIsWaitingForMic(true);
        setError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            const chunks = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/webm' });
                setAudioBlob(blob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setRecordingTime(0);
            setAudioBlob(null);

            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        } catch (err) {
            console.error('Error accessing microphone:', err);
            setError('Could not access microphone. Please check permissions.');
        } finally {
            setIsWaitingForMic(false);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            clearInterval(timerRef.current);
        }
    };

    const formatTime = (secs) => {
        const m = Math.floor(secs / 60).toString().padStart(2, '0');
        const s = (secs % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    // Preview waveform for recorded audio
    useEffect(() => {
        if (audioBlob && waveformRef.current && activeTab === 'record') {
            if (wavesurferRef.current) wavesurferRef.current.destroy();

            wavesurferRef.current = WaveSurfer.create({
                container: waveformRef.current,
                waveColor: 'rgba(16, 185, 129, 0.3)',
                progressColor: '#10B981',
                cursorColor: '#6366F1',
                barWidth: 2,
                barRadius: 3,
                responsive: true,
                height: 60,
            });

            const audioUrl = URL.createObjectURL(audioBlob);
            wavesurferRef.current.load(audioUrl);
        }
        return () => {
            if (wavesurferRef.current) wavesurferRef.current.destroy();
        }
    }, [audioBlob, activeTab]);

    const togglePlayback = () => {
        if (wavesurferRef.current) {
            wavesurferRef.current.playPause();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (activeTab === 'upload' && !file) return alert('Please select a file.');
        if (activeTab === 'record' && !audioBlob) return alert('Please record an audio.');

        const formData = new FormData();

        if (activeTab === 'upload') {
            formData.append('audio', file);
        } else {
            // Give the recording a name
            formData.append('audio', new File([audioBlob], 'recording.webm', { type: 'audio/webm' }));
        }

        setLoading(true);

        try {
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                }
            };

            const response = await axios.post('http://127.0.0.1:5000/api/process/upload', formData, config);

            if (response.data.status === 'success') {
                // Set the context and go to transcript
                setCurrentLecture(response.data.data);
                navigate('/transcript');
            }
        } catch (err) {
            console.error('Upload Error Original:', err);
            console.dir(err);
            console.log("Error Response:", err.response);
            setError(err.response?.data?.error || 'An error occurred while processing the audio.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container animate-fade-in" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
            <header style={{ marginBottom: '3rem' }}>
                <Link to="/dashboard" className="btn btn-secondary" style={{ marginBottom: '1.5rem', padding: '0.6rem' }}>
                    <ArrowLeft size={20} />
                </Link>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Process New Lecture</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Upload your recording or capture live audio to generate your study kit.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                <div className="glass-panel" style={{ padding: '0.5rem', display: 'flex', marginBottom: '2rem', gridColumn: '1 / -1' }}>
                    <button
                        className={`btn ${activeTab === 'upload' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ flex: 1, border: 'none' }}
                        onClick={() => setActiveTab('upload')}
                    >
                        <UploadCloud size={20} /> Upload File
                    </button>
                    <button
                        className={`btn ${activeTab === 'record' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ flex: 1, border: 'none' }}
                        onClick={() => setActiveTab('record')}
                    >
                        <Mic size={20} /> Record Live
                    </button>
                </div>

                <div className="glass-card" style={{ padding: '3rem', display: 'flex', flexDirection: 'column', gap: '2rem', gridColumn: '1 / -1' }}>
                    {activeTab === 'upload' ? (
                        <div
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            style={{
                                border: '2px dashed var(--border)',
                                borderRadius: '24px',
                                padding: '4rem 2rem',
                                textAlign: 'center',
                                background: 'rgba(255,255,255,0.02)',
                                transition: 'all 0.3s ease',
                                cursor: 'pointer'
                            }}
                            className="dropzone"
                            onClick={() => document.getElementById('fileInput').click()}
                        >
                            <input
                                type="file"
                                id="fileInput"
                                hidden
                                accept="audio/*"
                                onChange={handleFileSelect}
                            />
                            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(var(--primary-rgb), 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                <UploadCloud size={40} />
                            </div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{file ? file.name : 'Drop your audio file here'}</h3>
                            <p style={{ color: 'var(--text-dim)' }}>MP3, WAV, M4A up to 100MB</p>
                            {!file && <button className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Browse Files</button>}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                            <div style={{
                                width: 120,
                                height: 120,
                                borderRadius: '50%',
                                border: isRecording ? '4px solid var(--error)' : '4px solid var(--border)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 2rem',
                                position: 'relative'
                            }}>
                                {isRecording && <div style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', border: '4px solid var(--error)', animation: 'ping 1.5s infinite', opacity: 0.5 }}></div>}
                                <Mic size={48} color={isRecording ? 'var(--error)' : 'var(--text-main)'} />
                            </div>
                            <div style={{ fontSize: '3rem', fontWeight: 'bold', fontFamily: 'monospace', marginBottom: '1rem' }}>{formatTime(recordingTime)}</div>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                                {!isRecording ? (
                                    <button className="btn btn-primary" onClick={startRecording} disabled={isWaitingForMic}>
                                        {isWaitingForMic ? 'Accessing...' : <><Play size={18} /> Start Recording</>}
                                    </button>
                                ) : (
                                    <button className="btn btn-primary" style={{ background: 'var(--error)' }} onClick={stopRecording}>
                                        <Square size={18} /> Stop
                                    </button>
                                )}
                            </div>
                            {audioBlob && !isRecording && (
                                <div style={{ marginTop: '2rem', padding: '1.5rem', borderRadius: '16px', background: 'var(--bg-soft)' }}>
                                    <div ref={waveformRef} style={{ marginBottom: '1rem' }}></div>
                                    <button className="btn btn-secondary" onClick={togglePlayback}><Play size={18} /> Preview</button>
                                </div>
                            )}
                        </div>
                    )}

                    {error && <div style={{ color: 'var(--error)', background: 'rgba(255, 77, 77, 0.1)', padding: '1rem', borderRadius: '12px' }}>{error}</div>}

                    {!loading && (file || audioBlob) && (
                        <button className="btn btn-primary" style={{ width: '100%', padding: '1.2rem', fontSize: '1.1rem' }} onClick={handleSubmit}>
                            Generate Study Kit
                        </button>
                    )}

                    {loading && (
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                            <div className="spinner" style={{ width: 40, height: 40, border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
                            <h3>Processing Audio...</h3>
                        </div>
                    )}
                </div>
            </div>
            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes ping { 0% { transform: scale(1); opacity: 0.8; } 100% { transform: scale(1.4); opacity: 0; } }
            `}</style>
        </div>
    );
}

export default Upload;
