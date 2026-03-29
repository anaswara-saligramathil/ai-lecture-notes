import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Calendar, AlertCircle, Loader } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLecture } from '../context/LectureContext';

function History() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [_error, setError] = useState(null);
    const [loadingKitId, setLoadingKitId] = useState(null);
    const { token } = useAuth();
    const { setCurrentLecture } = useLecture();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const config = {
                    headers: {
                        ...(token ? { Authorization: `Bearer ${token}` } : {})
                    }
                };
                const response = await axios.get('http://127.0.0.1:5000/api/history', config);
                if (response.data.status === 'success') {
                    setHistory(response.data.data);
                }
            } catch (err) {
                console.error('History Fetch Error:', err);
                const msg = err.response?.status === 401 ? 'Auth expired. Please login again.' :
                    err.response?.status === 404 ? 'History route not found on server.' :
                        err.response?.data?.error || 'Failed to load history.';
                setError(msg);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [token]);

    const handleOpenStudyKit = async (lectureId) => {
        setLoadingKitId(lectureId);
        try {
            const config = {
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                }
            };
            const response = await axios.get(`http://127.0.0.1:5000/api/history/${lectureId}`, config);
            if (response.data.status === 'success') {
                setCurrentLecture(response.data.data);
                navigate('/transcript');
            }
        } catch (err) {
            console.error('Fetch specific kit error:', err);
            alert('Failed to load this study kit.');
        } finally {
            setLoadingKitId(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        // Handle SQLite format if it's just a string like "2023-01-01 12:00:00"
        const d = new Date(dateString.replace(' ', 'T'));
        return isNaN(d.getTime()) ? dateString : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const formatDuration = (seconds) => {
        if (!seconds) return 'N/A';
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="page-container animate-fade-in" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
            <header style={{ marginBottom: '3.5rem' }}>
                <Link to="/dashboard" className="btn btn-secondary" style={{ marginBottom: '1.5rem', padding: '0.6rem' }}>
                    <ArrowLeft size={18} />
                </Link>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', margin: 0, letterSpacing: '-0.02em' }}>Lecture Library</h1>
                        <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', marginTop: '0.5rem' }}>Manage and review your processed study materials</p>
                    </div>
                    <div style={{ padding: '0.8rem 1.5rem', borderRadius: '12px', background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', gap: '1.5rem' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{history.length}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total</div>
                        </div>
                        <div style={{ width: 1, background: 'var(--border)' }}></div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{history.filter(h => h.summary).length}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Analyzed</div>
                        </div>
                    </div>
                </div>
            </header>

            {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                    <div className="spinner" style={{ width: 50, height: 50, border: '5px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1.5rem' }}></div>
                    <p style={{ color: 'var(--text-dim)' }}>Accessing archives...</p>
                </div>
            ) : history.length === 0 ? (
                <div className="glass-panel" style={{ padding: '5rem 2rem', textAlign: 'center' }}>
                    <div style={{ width: 80, height: 80, borderRadius: '20px', background: 'rgba(var(--primary-rgb), 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                        <BookOpen size={40} />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>No Lectures Found</h2>
                    <p style={{ color: 'var(--text-dim)', maxWidth: '400px', margin: '0 auto 2rem' }}>Your processed lectures and study kits will appear here once you upload them.</p>
                    <Link to="/upload" className="btn btn-primary">Start First Analysis</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1.2rem' }}>
                    {history.map((lec) => (
                        <div key={lec.kit_id} className="glass-card" style={{ padding: '1.5rem 2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '2rem' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.6rem' }}>
                                    <h3 style={{ fontSize: '1.3rem', margin: 0 }}>{lec.title}</h3>
                                    <div style={{ padding: '0.3rem 0.8rem', borderRadius: '20px', background: 'rgba(var(--primary-rgb), 0.1)', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Study Kit</div>
                                </div>
                                <div style={{ display: 'flex', gap: '2rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={16} /> {formatDate(lec.created_at)}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={16} /> {formatDuration(lec.duration)}</span>
                                </div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.8rem', maxWidth: '800px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {lec.summary || "Transcribed lecture content ready for review."}
                                </p>
                            </div>
                            <button
                                className="btn btn-primary"
                                style={{ minWidth: '180px' }}
                                onClick={() => handleOpenStudyKit(lec.lecture_id)}
                                disabled={loadingKitId === lec.lecture_id}
                            >
                                {loadingKitId === lec.lecture_id ? <div className="spinner" style={{ width: 18, height: 18, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div> : <><BookOpen size={18} /> Open Kit</>}
                            </button>
                        </div>
                    ))}
                </div>
            )}
            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}

export default History;
