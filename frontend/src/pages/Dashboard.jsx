import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLecture } from '../context/LectureContext';
import { UploadCloud, BookOpen, Clock, Activity, CheckCircle, FileText } from 'lucide-react';
import axios from 'axios';

function Dashboard() {
    const { user } = useAuth();
    const { setCurrentLecture } = useLecture();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ total: 0, analyzed: 0 });
    const [recent, setRecent] = useState([]);
    const [loadingKitId, setLoadingKitId] = useState(null);

    const openKit = async (lectureId) => {
        if (!lectureId) return;
        setLoadingKitId(lectureId);
        try {
            const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }};
            const res = await axios.get(`http://127.0.0.1:5000/api/history/${lectureId}`, config);
            if (res.data.status === 'success') {
                setCurrentLecture(res.data.data);
                navigate('/transcript');
            }
        } catch (err) {
            console.error("Error opening kit:", err);
            alert("Failed to load study kit. Please try again.");
        } finally {
            setLoadingKitId(null);
        }
    };

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }};
                const res = await axios.get('http://127.0.0.1:5000/api/history', config);
                if (res.data.status === 'success') {
                    const data = res.data.data;
                    setStats({ total: data.length, analyzed: data.filter(d => d.summary).length });
                    setRecent(data.slice(0, 3));
                }
            } catch (err) {
                console.error("Failed to fetch history stats", err);
            }
        };
        fetchHistory();
    }, []);

    const formatDuration = (seconds) => {
        if (!seconds) return 'N/A';
        const m = Math.floor(seconds / 60);
        return `${m} min`;
    };



    return (
        <div className="page-container animate-fade-in" style={{ paddingBottom: '3rem', paddingTop: '3rem' }}>
            <header style={{ marginBottom: '4rem' }}>
                <h1 style={{ fontSize: '3.4rem', fontWeight: '800', margin: '0 0 0.8rem 0', letterSpacing: '-0.04em', background: 'linear-gradient(135deg, #FFF 30%, rgba(255,255,255,0.5) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Welcome back, {user?.name?.split(' ')[0] || 'Scholar'}
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', margin: 0, opacity: 0.8, fontWeight: '400' }}>
                    Here's a snapshot of your progress and study materials.
                </p>
            </header>

            {/* Quick Stats & Quick Upload Row */}
            {/* Quick Stats Row (3 Columns) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
                {/* Information Card: Secondary Accent */}
                <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.2rem', borderLeft: '4px solid var(--secondary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lectures Processed</span>
                        <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(var(--secondary-rgb), 0.15)' }}>
                            <BookOpen size={20} color="var(--secondary)" />
                        </div>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, color: 'white' }}>{stats.total}</div>
                </div>

                {/* Success Card: Success Accent */}
                <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.2rem', borderLeft: '4px solid var(--success)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Successfully Analyzed</span>
                        <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)' }}>
                            <CheckCircle size={20} color="var(--success)" />
                        </div>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, color: 'white' }}>{stats.analyzed}</div>
                </div>

                {/* Primary Metric: Study Sessions */}
                <div className="glass-card" style={{ 
                    padding: '2.2rem 2rem', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '1.2rem', 
                    background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15), rgba(59, 130, 246, 0.05))',
                    border: '1px solid rgba(6, 182, 212, 0.3)',
                    boxShadow: '0 10px 30px -10px rgba(6, 182, 212, 0.2)',
                    transform: 'scale(1.02)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Study Sessions</span>
                        <div style={{ padding: '10px', borderRadius: '12px', background: 'var(--primary)', boxShadow: '0 0 15px rgba(6, 182, 212, 0.4)' }}>
                            <Activity size={22} color="white" />
                        </div>
                    </div>
                    <div style={{ fontSize: '3rem', fontWeight: 900, margin: 0, color: 'white', textShadow: '0 0 20px rgba(6, 182, 212, 0.3)' }}>{stats.total * 2}</div>
                </div>
            </div>

            {/* Full-Width Quick Upload Row */}
            <div style={{ marginBottom: '5rem' }}>
                <Link to="/upload" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="glass-card" style={{ 
                        padding: '2.5rem 3rem', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '2.5rem',
                        border: '2px solid var(--primary)',
                        background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.12), rgba(6, 182, 212, 0.05))',
                        width: '100%',
                        transition: 'all 0.4s cubic-bezier(0.23, 1, 0.32, 1)',
                        boxShadow: '0 8px 30px rgba(6, 182, 212, 0.15)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-8px) scale(1.01)';
                        e.currentTarget.style.boxShadow = '0 15px 40px rgba(6, 182, 212, 0.25)';
                        e.currentTarget.style.borderColor = 'var(--accent)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0) scale(1)';
                        e.currentTarget.style.boxShadow = '0 8px 30px rgba(6, 182, 212, 0.15)';
                        e.currentTarget.style.borderColor = 'var(--primary)';
                    }}
                    >
                        {/* Decorative glow background element */}
                        <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '150px', height: '150px', background: 'var(--primary)', filter: 'blur(80px)', opacity: 0.15, pointerEvents: 'none' }}></div>
                        
                        <div style={{ 
                            width: 72, 
                            height: 72, 
                            borderRadius: '18px', 
                            background: 'linear-gradient(135deg, var(--primary), var(--secondary))', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            boxShadow: '0 10px 25px rgba(6, 182, 212, 0.4)', 
                            flexShrink: 0,
                            position: 'relative'
                        }}>
                            <UploadCloud size={32} color="white" />
                        </div>
                        <div style={{ flex: 1 }}>
                            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem', color: 'white', fontWeight: 800, letterSpacing: '-0.02em' }}>Quick Upload</h4>
                            <p style={{ color: 'var(--text-dim)', fontSize: '1rem', margin: 0, opacity: 0.85, lineHeight: '1.6', maxWidth: '800px' }}>
                                Upload your lecture to generate notes, summaries, and quizzes instantly.
                            </p>
                        </div>
                        <div style={{ padding: '12px', color: 'var(--primary)', opacity: 0.8, background: 'rgba(139, 92, 246, 0.1)', borderRadius: '50%' }}>
                           <span style={{ fontSize: '2rem', lineHeight: 1 }}>→</span>
                        </div>
                    </div>
                </Link>
            </div>

            <div style={{ display: 'grid', gap: '2.5rem', marginTop: '1rem' }}>
                {/* Full-width Recent Activity Section */}
                <section>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '0 0.5rem' }}>
                        <h3 style={{ fontSize: '1.5rem', margin: 0, fontWeight: 700, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                            <Clock size={20} color="var(--primary)" /> Recent Activity
                        </h3>
                        <Link to="/lectures" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                            View Library <span style={{fontSize: '1.2rem'}}>→</span>
                        </Link>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                        {recent.length === 0 ? (
                            <div className="glass-panel" style={{ padding: '5rem 2rem', textAlign: 'center', gridColumn: '1 / -1', border: '1px dashed var(--border)', background: 'rgba(255, 255, 255, 0.01)' }}>
                                <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(139, 92, 246, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                                    <FileText size={40} color="var(--text-muted)" style={{ opacity: 0.5 }} />
                                </div>
                                <h3 style={{ fontSize: '1.4rem', marginBottom: '0.8rem', color: 'white' }}>No recent activity yet</h3>
                                <p style={{ color: 'var(--text-dim)', fontSize: '1.05rem', maxWidth: '400px', margin: '0 auto 2.5rem' }}>
                                    Your processed lectures and study kits will appear here once you upload them.
                                </p>
                                <Link to="/upload" className="btn btn-primary" style={{ padding: '12px 32px' }}>Start First Analysis</Link>
                            </div>
                        ) : (
                            recent.map((item, idx) => (
                                <div 
                                    key={idx} 
                                    className="glass-card" 
                                    style={{ 
                                        padding: '1.5rem 2.2rem', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'space-between', 
                                        borderLeft: '1px solid var(--border)',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onClick={() => openKit(item.lecture_id)}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                                        e.currentTarget.style.transform = 'translateY(-3px)';
                                        e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.8rem', flex: 1 }}>
                                        <div style={{ 
                                            width: 52, 
                                            height: 52, 
                                            borderRadius: '14px', 
                                            background: 'rgba(139, 92, 246, 0.1)', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                                        }}>
                                            <FileText size={26} color="var(--primary)" />
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.4rem' }}>
                                                <h4 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</h4>
                                                {item.status === 'failed' ? (
                                                    <div style={{ padding: '2px 10px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.12)', color: 'var(--error)', fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                                        Failed
                                                    </div>
                                                ) : (
                                                    <div style={{ 
                                                        padding: '2px 10px', 
                                                        borderRadius: '6px', 
                                                        background: !item.summary ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.12)', 
                                                        color: !item.summary ? 'var(--warning)' : 'var(--success)', 
                                                        fontSize: '0.72rem', 
                                                        fontWeight: 800, 
                                                        letterSpacing: '0.04em',
                                                        textTransform: 'uppercase',
                                                        border: !item.summary ? '1px solid rgba(245, 158, 11, 0.2)' : '1px solid rgba(16, 185, 129, 0.2)'
                                                    }}>
                                                        {!item.summary ? 'Processing' : 'Completed'}
                                                    </div>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BookOpen size={15}/> {formatDuration(item.duration)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ 
                                        width: 40, 
                                        height: 40, 
                                        borderRadius: '50%', 
                                        background: 'rgba(139, 92, 246, 0.1)', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center', 
                                        color: 'var(--primary)',
                                        opacity: loadingKitId === item.lecture_id ? 0.5 : 0.8,
                                        transition: 'all 0.3s ease'
                                    }}>
                                        {loadingKitId === item.lecture_id ? (
                                            <div style={{ width: 16, height: 16, border: '2px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                        ) : (
                                            <span style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>→</span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}

export default Dashboard;
