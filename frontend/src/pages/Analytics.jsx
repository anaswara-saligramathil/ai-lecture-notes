import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BookOpen, Clock, FileText, Award, Flame, Brain, ArrowRight, Activity, Zap, RefreshCw, Quote } from 'lucide-react';

const MOTIVATIONAL_QUOTES = {
    encouragement: [
        { text: "Consistency is more important than perfection.", author: "Unknown" },
        { text: "Small progress every day leads to big results.", author: "Unknown" },
        { text: "Every expert was once a beginner.", author: "Helen Hayes" },
        { text: "Don't let what you cannot do interfere with what you can do.", author: "John Wooden" },
        { text: "Mistakes are proof that you are trying.", author: "Samantha Snyder" }
    ],
    achievement: [
        { text: "Great things are done by a series of small things brought together.", author: "Vincent Van Gogh" },
        { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
        { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
        { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" }
    ],
    discipline: [
        { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
        { text: "We must all suffer one of two things: the pain of discipline or the pain of regret.", author: "Jim Rohn" },
        { text: "You will never always be motivated, so you must learn to be disciplined.", author: "Unknown" },
        { text: "A year from now you may wish you had started today.", author: "Karen Lamb" }
    ]
};

function Analytics() {
    const { token } = useAuth();
    const [history, setHistory] = useState([]);
    const [quizHistory, setQuizHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [timeFilter, setTimeFilter] = useState('30d');
    const [currentQuote, setCurrentQuote] = useState(null);

    useEffect(() => {
        const fetchAllData = async () => {
            setLoading(true);
            try {
                const config = { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }};
                const response = await axios.get('http://127.0.0.1:5000/api/history', config);
                if (response.data.status === 'success') {
                    setHistory(response.data.data);
                }
            } catch (err) {
                console.error('Analytics Fetch Error:', err);
            }
            
            const localQuizzes = JSON.parse(localStorage.getItem('quizHistory')) || [];
            setQuizHistory(localQuizzes);
            
            setLoading(false);
        };
        fetchAllData();
    }, [token]);

    // Format utility
    const shortLabel = (str, len = 15) => (str?.length > len ? str.substring(0, len) + '...' : str || 'Unknown');
    const formatDuration = (secs) => `${Math.floor(secs / 60)}m ${secs % 60}s`;

    // Process Data based on Filter
    const processedData = useMemo(() => {
        const now = new Date();
        const cutoff = new Date();
        if (timeFilter === '7d') cutoff.setDate(now.getDate() - 7);
        if (timeFilter === '30d') cutoff.setDate(now.getDate() - 30);
        
        const filterFn = (d) => timeFilter === 'all' || new Date(d) >= cutoff;

        const filteredHistory = history.filter(item => filterFn(item.created_at));
        const filteredQuiz = quizHistory.filter(item => filterFn(item.date));

        // 1. Summary Cards
        const totalLectures = filteredHistory.length;
        const totalStudySeconds = filteredHistory.reduce((acc, curr) => acc + (curr.duration || 0), 0);
        const notesGenerated = filteredHistory.reduce((acc, curr) => acc + (curr.summary || curr.key_points ? 1 : 0), 0);
        
        const totalQuizzes = filteredQuiz.length;
        const avgQuizScore = totalQuizzes > 0 
            ? Math.round(filteredQuiz.reduce((a, b) => a + b.score, 0) / totalQuizzes) 
            : 0;

        // Daily Activity Map (for streak and line chart)
        const dailyActivityMap = {};
        filteredHistory.forEach(item => {
            const dateStr = item.created_at ? item.created_at.split(' ')[0] : new Date().toISOString().split('T')[0];
            if (!dailyActivityMap[dateStr]) dailyActivityMap[dateStr] = 0;
            dailyActivityMap[dateStr] += (item.duration || 0) / 60; // in minutes
        });

        // 2. Study Time Trend
        const studyTimeTrend = Object.keys(dailyActivityMap).sort().map(date => ({
            date: date.substring(5), // MM-DD
            duration: Math.round(dailyActivityMap[date])
        }));

        // 3. Lecture Engagement
        const engagementData = [...filteredHistory].sort((a, b) => (b.duration || 0) - (a.duration || 0)).slice(0, 5).map(item => ({
            name: shortLabel(item.title),
            minutes: Math.round((item.duration || 0) / 60)
        }));

        // 4. Quiz Performance per Lecture
        const quizPerfMap = {};
        filteredQuiz.forEach(q => {
            if (!quizPerfMap[q.lectureId]) {
                quizPerfMap[q.lectureId] = { title: q.title, total: 0, count: 0 };
            }
            quizPerfMap[q.lectureId].total += q.score;
            quizPerfMap[q.lectureId].count += 1;
        });

        const quizPerfData = Object.keys(quizPerfMap).map(id => ({
            name: shortLabel(quizPerfMap[id].title),
            score: Math.round(quizPerfMap[id].total / quizPerfMap[id].count)
        }));

        // 5. Notes Activity
        const notesData = filteredHistory.slice(0, 5).map(item => ({
            name: shortLabel(item.title),
            notesCount: (item.key_points ? item.key_points.length : (item.summary ? 5 : 0)) // estimation if key_points array is absent
        }));

        // 6. Calculate Streak
        let streak = 0;
        let pDate = new Date();
        while(true) {
            const dStr = pDate.toISOString().split('T')[0];
            if(dailyActivityMap[dStr] || quizHistory.some(q => q.date?.startsWith(dStr))) {
                streak++;
                pDate.setDate(pDate.getDate() - 1);
            } else {
                if (streak === 0 && pDate.toDateString() === new Date().toDateString()) {
                    // check yesterday if today is 0
                    pDate.setDate(pDate.getDate() - 1);
                } else {
                    break;
                }
            }
        }

        // Usage Insights text computations
        // How many days studied this week?
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        const activeDaysThisWeek = new Set([
            ...filteredHistory.filter(h => new Date(h.created_at) >= oneWeekAgo).map(h => h.created_at?.split(' ')[0]),
            ...filteredQuiz.filter(q => new Date(q.date) >= oneWeekAgo).map(q => q.date?.split('T')[0])
        ]).size;

        const maxDurationLec = engagementData[0]?.name || 'None';
        let bestQuizLec = 'None';
        if (quizPerfData.length > 0) {
            bestQuizLec = [...quizPerfData].sort((a, b) => b.score - a.score)[0].name;
        }

        return {
            totalLectures,
            totalStudyMinutes: Math.floor(totalStudySeconds / 60),
            notesGenerated,
            avgQuizScore,
            streak,
            studyTimeTrend,
            engagementData,
            quizPerfData,
            notesData,
            activeDaysThisWeek,
            maxDurationLec,
            bestQuizLec,
            filteredHistory,
            quizMap: quizPerfMap
        };
    }, [history, quizHistory, timeFilter]);

    const refreshQuote = () => {
        let category = 'encouragement';
        if (processedData.totalLectures === 0 || processedData.totalStudyMinutes === 0 || processedData.streak === 0) {
            category = 'discipline';
        } else if (processedData.streak >= 3 || processedData.avgQuizScore >= 80) {
            category = 'achievement';
        } else if (processedData.avgQuizScore > 0 && processedData.avgQuizScore <= 60) {
            category = 'encouragement';
        }
        
        const quotes = MOTIVATIONAL_QUOTES[category];
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        setCurrentQuote(randomQuote);
    };

    useEffect(() => {
        if (!loading && processedData) {
            refreshQuote();
        }
    }, [loading, processedData]);

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
                <div className="spinner" style={{ width: 50, height: 50, border: '5px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            </div>
        );
    }

    return (
        <div className="page-container animate-fade-in" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', margin: '0 0 0.5rem 0', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Activity color="var(--primary)" size={32} /> Your Analytics
                    </h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', margin: 0 }}>Discover insights and track your learning progress.</p>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-card)', padding: '0.4rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    {['7d', '30d', 'all'].map(t => (
                        <button
                            key={t}
                            onClick={() => setTimeFilter(t)}
                            style={{
                                border: 'none',
                                background: timeFilter === t ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                                color: timeFilter === t ? 'var(--primary)' : 'var(--text-dim)',
                                padding: '0.6rem 1.2rem',
                                borderRadius: '8px',
                                fontWeight: timeFilter === t ? 600 : 400,
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                textTransform: 'uppercase',
                                fontSize: '0.8rem'
                            }}
                        >
                            {t === 'all' ? 'All Time' : t === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
                        </button>
                    ))}
                </div>
            </header>

            {/* SUMMARY CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="glass-card" style={{ padding: '1.5rem', borderTop: '4px solid var(--primary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '1rem' }}><BookOpen size={20} /> <span style={{fontSize:'0.85rem', fontWeight:600}}>LECTURES</span></div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{processedData.totalLectures}</div>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderTop: '4px solid var(--secondary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '1rem' }}><Clock size={20} /> <span style={{fontSize:'0.85rem', fontWeight:600}}>STUDY MINS</span></div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{processedData.totalStudyMinutes}</div>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderTop: '4px solid var(--accent)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '1rem' }}><FileText size={20} /> <span style={{fontSize:'0.85rem', fontWeight:600}}>NOTES GENERATED</span></div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{processedData.notesGenerated}</div>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderTop: '4px solid var(--warning)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '1rem' }}><Award size={20} /> <span style={{fontSize:'0.85rem', fontWeight:600}}>AVG QUIZ SCORE</span></div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: processedData.avgQuizScore >= 70 ? 'var(--success)' : 'inherit' }}>{processedData.avgQuizScore}%</div>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderTop: '4px solid var(--error)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '1rem' }}><Flame size={20} /> <span style={{fontSize:'0.85rem', fontWeight:600}}>STREAK</span></div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{processedData.streak} <span style={{fontSize:'1rem', color:'var(--text-dim)', fontWeight:500}}>days</span></div>
                </div>
            </div>

            {/* USAGE TEXT & AI INSIGHTS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem', marginBottom: '3rem' }}>
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Zap size={20}/> Usage Insights</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '1.1rem' }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)' }}/>
                            You studied <strong style={{ color: 'white' }}>{processedData.activeDaysThisWeek}</strong> days this week.
                        </li>
                        <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '1.1rem' }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--secondary)' }}/>
                            Most active module: <strong style={{ color: 'white' }}>{processedData.maxDurationLec}</strong>
                        </li>
                        <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '1.1rem' }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }}/>
                            Best performance: <strong style={{ color: 'white' }}>{processedData.bestQuizLec}</strong>
                        </li>
                    </ul>
                </div>

                <div className="glass-card" style={{ padding: '2rem', background: 'linear-gradient(145deg, rgba(139, 92, 246, 0.05), rgba(0,0,0,0))', border: '1px solid rgba(139, 92, 246, 0.2)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.3rem', margin: 0, color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Quote size={20}/> Daily Motivation</h3>
                        <button onClick={refreshQuote} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <RefreshCw size={14} /> New Quote
                        </button>
                    </div>
                    {currentQuote ? (
                        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                            <p style={{ margin: '0 0 1rem 0', fontSize: '1.4rem', fontStyle: 'italic', fontWeight: '500', color: 'var(--text-main)', lineHeight: '1.4' }}>
                                "{currentQuote.text}"
                            </p>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                — {currentQuote.author}
                            </p>
                        </div>
                    ) : (
                        <div style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="spinner" style={{ width: 30, height: 30, border: '3px solid var(--border)', borderTopColor: 'var(--secondary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                        </div>
                    )}
                </div>
            </div>

            {/* GRAPHS SECTION */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '2rem', marginBottom: '3rem' }}>
                {/* 1. Study Time Trend */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '2rem', color: 'var(--text-main)' }}>Study Time Trend (Minutes)</h3>
                    {processedData.studyTimeTrend.length > 0 ? (
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <LineChart data={processedData.studyTimeTrend}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickMargin={10} />
                                    <YAxis stroke="var(--text-muted)" fontSize={12} />
                                    <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                                    <Line type="monotone" dataKey="duration" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--primary)' }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <div style={{height: 300, display: 'flex', alignItems:'center', justifyContent: 'center', color: 'var(--text-muted)'}}>No data available</div>}
                </div>

                {/* 2. Lecture Engagement */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '2rem', color: 'var(--text-main)' }}>Lecture Engagement (Top 5 Duration)</h3>
                    {processedData.engagementData.length > 0 ? (
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={processedData.engagementData} layout="vertical" margin={{ left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                                    <XAxis type="number" stroke="var(--text-muted)" fontSize={12} />
                                    <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={12} width={100} />
                                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                                    <Bar dataKey="minutes" fill="var(--secondary)" radius={[0, 4, 4, 0]} barSize={24} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <div style={{height: 300, display: 'flex', alignItems:'center', justifyContent: 'center', color: 'var(--text-muted)'}}>No data available</div>}
                </div>

                {/* 3. Quiz Performance */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '2rem', color: 'var(--text-main)' }}>Quiz Performance Average</h3>
                    {processedData.quizPerfData.length > 0 ? (
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={processedData.quizPerfData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickMargin={10} />
                                    <YAxis stroke="var(--text-muted)" fontSize={12} domain={[0, 100]} />
                                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                                    <Bar dataKey="score" fill="var(--warning)" radius={[4, 4, 0, 0]} barSize={36} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <div style={{height: 300, display: 'flex', alignItems:'center', justifyContent: 'center', color: 'var(--text-muted)'}}>Take quizzes to see data</div>}
                </div>

                {/* 4. Notes Activity (Count per lecture) */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '2rem', color: 'var(--text-main)' }}>Notes Generated per Lecture</h3>
                    {processedData.notesData.length > 0 ? (
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={processedData.notesData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickMargin={10} />
                                    <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
                                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                                    <Bar dataKey="notesCount" fill="var(--accent)" radius={[4, 4, 0, 0]} barSize={36} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <div style={{height: 300, display: 'flex', alignItems:'center', justifyContent: 'center', color: 'var(--text-muted)'}}>No notes available</div>}
                </div>
            </div>

        </div>
    );
}

export default Analytics;
