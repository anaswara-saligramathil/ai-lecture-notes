import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers, Calendar } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLecture } from '../context/LectureContext';

function Library() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingKitId, setLoadingKitId] = useState(null);
    const { token } = useAuth();
    const { setCurrentLecture } = useLecture();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const config = { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }};
                const response = await axios.get('http://127.0.0.1:5000/api/history', config);
                if (response.data.status === 'success') {
                    // Only show lectures that likely have flashcards (analyzed)
                    setHistory(response.data.data.filter(lec => lec.summary));
                }
            } catch (err) {
                console.error('Library Fetch Error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [token]);

    const handleOpenFlashcards = async (lectureId) => {
        setLoadingKitId(lectureId);
        try {
            const config = { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }};
            const response = await axios.get(`http://127.0.0.1:5000/api/history/${lectureId}`, config);
            if (response.data.status === 'success') {
                setCurrentLecture(response.data.data);
                navigate('/flashcards');
            }
        } catch (err) {
            console.error('Fetch specific kit error:', err);
            alert('Failed to load flashcards.');
        } finally {
            setLoadingKitId(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const d = new Date(dateString.replace(' ', 'T'));
        return isNaN(d.getTime()) ? dateString : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    };

    return (
        <div className="page-container animate-fade-in" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
            <header style={{ marginBottom: '3.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '1.5rem' }}>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', margin: 0, letterSpacing: '-0.02em' }}>Flashcard Library</h1>
                        <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', marginTop: '0.5rem' }}>Review all your saved flashcard sets from past lectures</p>
                    </div>
                </div>
            </header>

            {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                    <div className="spinner" style={{ width: 50, height: 50, border: '5px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1.5rem' }}></div>
                    <p style={{ color: 'var(--text-dim)' }}>Loading flashcards...</p>
                </div>
            ) : history.length === 0 ? (
                <div className="glass-panel" style={{ padding: '5rem 2rem', textAlign: 'center' }}>
                    <div style={{ width: 80, height: 80, borderRadius: '20px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                        <Layers size={40} />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>No Flashcards Found</h2>
                    <p style={{ color: 'var(--text-dim)', maxWidth: '400px', margin: '0 auto 2rem' }}>Process a lecture to automatically generate flashcard sets.</p>
                    <Link to="/upload" className="btn btn-primary">Start New Analysis</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {history.map((lec) => (
                        <div key={lec.kit_id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '100%', borderTop: '4px solid var(--success)' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
                                    <Layers size={20} />
                                </div>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Calendar size={14} /> {formatDate(lec.created_at)}
                                </span>
                            </div>
                            
                            <h3 style={{ fontSize: '1.2rem', margin: '0 0 0.5rem 0', flex: 1 }}>{lec.title}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Flashcard Study Set</p>
                            
                            <button
                                className="btn"
                                style={{ width: '100%', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.3)' }}
                                onClick={() => handleOpenFlashcards(lec.lecture_id)}
                                disabled={loadingKitId === lec.lecture_id}
                            >
                                {loadingKitId === lec.lecture_id ? <div className="spinner" style={{ width: 18, height: 18, border: '2px solid var(--success)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div> : 'Study Flashcards'}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Library;
