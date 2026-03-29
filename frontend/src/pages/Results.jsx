import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Download, Layers, AlignLeft, Info, HelpCircle, Loader, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
import { useAuth } from '../context/AuthContext';
import { useLecture } from '../context/LectureContext';

// Mock Vocabulary Component Definition (we will create a full version later)
const VocabWord = ({ word, explanation }) => {
    const [showTooltip, setShowTooltip] = useState(false);
    return (
        <span
            className="vocab-word"
            style={{
                borderBottom: '2px dashed var(--accent)',
                cursor: 'help',
                position: 'relative',
                color: 'var(--primary)',
                fontWeight: 500
            }}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
        >
            {word}
            {showTooltip && (
                <div style={{
                    position: 'absolute',
                    bottom: '100%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: 'var(--text-main)',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    whiteSpace: 'nowrap',
                    zIndex: 10,
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    marginBottom: '5px'
                }}>
                    {explanation}
                </div>
            )}
        </span>
    );
};

function Results() {
    const [activeTab, setActiveTab] = useState('notes');
    const [exporting, setExporting] = useState(false);
    const { token } = useAuth();
    const { currentLecture: resultData } = useLecture();

    const handleExportPDF = () => {
        if (!resultData) {
            alert("No lecture loaded. Please select a lecture first.");
            return;
        }

        setExporting(true);

        const container = document.createElement('div');
        container.style.padding = '40px';
        container.style.fontFamily = 'Helvetica, Arial, sans-serif';
        container.style.color = '#222';
        container.style.lineHeight = '1.6';

        const safeTitle = resultData.title || "Processed Lecture";
        const duration = resultData.duration ? `${Math.floor(resultData.duration / 60)}:${(resultData.duration % 60).toString().padStart(2, '0')}` : "N/A";
        
        const titleHtml = `<h1 style="font-size: 28px; color: #111; border-bottom: 2px solid #8b5cf6; padding-bottom: 10px; margin-bottom: 10px;">${safeTitle}</h1>`;
        const metaHtml = `<div style="color: #666; font-size: 14px; margin-bottom: 30px;">
            <strong>Export Date:</strong> ${new Date().toLocaleDateString()}<br/>
            <strong>Total Duration:</strong> ${duration}
        </div>`;
        
        const summaryHtml = `
            <div style="page-break-inside: avoid; margin-bottom: 30px;">
                <h2 style="font-size: 22px; color: #8b5cf6; margin-bottom: 15px;">Executive Summary</h2>
                <p style="font-size: 16px; margin: 0;">${resultData.summary || 'No summary available.'}</p>
            </div>
        `;

        const keypointsHtml = `
            <div style="page-break-inside: avoid; margin-bottom: 30px;">
                <h2 style="font-size: 22px; color: #8b5cf6; margin-bottom: 15px;">Key Takeaways</h2>
                <ul style="font-size: 16px; padding-left: 20px;">
                    ${(resultData.key_points || []).map(kp => `<li style="margin-bottom: 8px;">${kp}</li>`).join('')}
                </ul>
            </div>
        `;
        
        const transcriptHtml = `
            <div style="margin-bottom: 30px;">
                <h2 style="font-size: 22px; color: #8b5cf6; margin-bottom: 15px; page-break-after: avoid;">Full Transcript</h2>
                <div style="font-size: 16px; text-align: justify; white-space: pre-wrap;">${resultData.transcript || 'No transcript available.'}</div>
            </div>
        `;

        let quizHtml = '';
        if (resultData.quiz && resultData.quiz.length > 0) {
            quizHtml = `
                <div style="page-break-before: always; margin-bottom: 30px;">
                    <h2 style="font-size: 22px; color: #8b5cf6; margin-bottom: 15px;">Quiz Reference</h2>
                    ${resultData.quiz.map((q, i) => `
                        <div style="margin-bottom: 15px; page-break-inside: avoid;">
                            <strong style="font-size: 16px;">Q${i+1}: ${q.question}</strong>
                            <div style="color: #059669; margin-top: 5px; font-weight: bold;">
                                Answer: ${q.options[q.answer]}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
        
        container.innerHTML = titleHtml + metaHtml + summaryHtml + keypointsHtml + transcriptHtml + quizHtml;
        
        const opt = {
            margin:       15,
            filename:     `${safeTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2 },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        
        html2pdf().set(opt).from(container).save().then(() => {
            setExporting(false);
        }).catch(err => {
            console.error("PDF Gen error", err);
            setExporting(false);
            alert("Failed to export PDF format.");
        });
    };

    if (!resultData) {
        return (
            <div className="page-container animate-fade-in" style={{ paddingTop: '6rem', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '2rem' }}>No lecture selected.</h2>
                <Link to="/lectures" className="btn btn-primary">Go to Lectures (Library)</Link>
            </div>
        );
    }

    const displayData = {
        title: resultData.title || "Processed Lecture",
        duration: resultData.duration ? `${Math.floor(resultData.duration / 60)}:${(resultData.duration % 60).toString().padStart(2, '0')}` : "Generated Just Now",
        summary: resultData.summary,
        keyPoints: resultData.key_points || [],
        notes: <p>{resultData.transcript}</p>,
        flashcards: resultData.flashcards || [],
        quiz: resultData.quiz || []
    };

    return (
        <div className="page-container animate-fade-in" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.5rem' }}>
                        <Link to="/dashboard" className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '10px' }}>
                            <ArrowLeft size={18} />
                        </Link>
                        <span style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Analysis Complete</span>
                    </div>
                    <h1 style={{ fontSize: '2.5rem', margin: 0, letterSpacing: '-0.02em' }}>{displayData.title}</h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', marginTop: '0.5rem' }}>{displayData.duration} • AI Study Kit Generated</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-primary" onClick={handleExportPDF} disabled={exporting}>
                        {exporting ? <Loader size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={18} />}
                        {exporting ? 'Generating PDF...' : 'Download PDF'}
                    </button>
                    <Link to="/lectures" className="btn btn-secondary">
                        Lecture List
                    </Link>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) 3fr', gap: '2.5rem' }}>
                {/* Sidebar Navigation */}
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="glass-panel" style={{ padding: '1rem', border: '1px solid var(--border)' }}>
                        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            <button
                                className={`btn ${activeTab === 'notes' ? 'btn-primary' : 'btn-secondary'} `}
                                style={{ justifyContent: 'flex-start', padding: '1.2rem', border: 'none', background: activeTab === 'notes' ? '' : 'transparent' }}
                                onClick={() => setActiveTab('notes')}
                            >
                                <AlignLeft size={20} /> Lecture Notes
                            </button>
                            <button
                                className={`btn ${activeTab === 'summary' ? 'btn-primary' : 'btn-secondary'} `}
                                style={{ justifyContent: 'flex-start', padding: '1.2rem', border: 'none', background: activeTab === 'summary' ? '' : 'transparent' }}
                                onClick={() => setActiveTab('summary')}
                            >
                                <Info size={20} /> Summary
                            </button>
                        </nav>
                    </div>

                    <div className="glass-card" style={{ padding: '1.5rem' }}>
                        <h4 style={{ marginBottom: '1.2rem', fontSize: '0.9rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Study Tools</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            <Link to="/flashcards" className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.2rem', textDecoration: 'none', color: 'inherit', border: '1px solid rgba(var(--secondary-rgb), 0.2)' }}>
                                <div style={{ color: 'var(--secondary)' }}><Layers size={24} /></div>
                                <div>
                                    <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>Flashcards</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Retain key terms</div>
                                </div>
                            </Link>
                            <Link to="/quiz" className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.2rem', textDecoration: 'none', color: 'inherit', border: '1px solid rgba(var(--accent-rgb), 0.2)' }}>
                                <div style={{ color: 'var(--accent)' }}><HelpCircle size={24} /></div>
                                <div>
                                    <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>Quiz Mode</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Test your knowledge</div>
                                </div>
                            </Link>
                        </div>
                    </div>
                </aside>

                {/* Content Area */}
                <main>
                    {activeTab === 'notes' && (
                        <div className="glass-card animate-fade-in" style={{ padding: '3.5rem', minHeight: '600px', position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '2rem', right: '2rem', opacity: 0.1 }}><AlignLeft size={64} /></div>
                            <h2 style={{ fontSize: '2rem', marginBottom: '2.5rem', color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>Lecture Transcript</h2>
                            <div className="transcript-content" style={{ fontSize: '1.15rem', lineHeight: '1.9', color: 'var(--text-main)', textAlign: 'justify' }}>
                                {displayData.notes}
                            </div>
                        </div>
                    )}

                    {activeTab === 'summary' && (
                        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <div className="glass-card" style={{ padding: '3rem' }}>
                                <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                    <Info size={28} color="var(--primary)" /> Executive Summary
                                </h2>
                                <p style={{ fontSize: '1.2rem', lineHeight: '1.8', color: 'var(--text-dim)', margin: 0 }}>
                                    {displayData.summary}
                                </p>
                            </div>

                            <div className="glass-card" style={{ padding: '3rem' }}>
                                <h2 style={{ fontSize: '1.8rem', marginBottom: '2rem' }}>Key Takeaways</h2>
                                <div style={{ display: 'grid', gap: '1.2rem' }}>
                                    {displayData.keyPoints.map((point, index) => (
                                        <div key={index} className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                                            <div style={{
                                                minWidth: '32px',
                                                height: '32px',
                                                borderRadius: '10px',
                                                background: 'rgba(var(--primary-rgb), 0.1)',
                                                color: 'var(--primary)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 'bold'
                                            }}>{index + 1}</div>
                                            <div style={{ fontSize: '1.1rem', color: 'var(--text-main)', lineHeight: '1.6' }}>{point}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            <style>{`
                .transcript-content p {
                    margin-bottom: 2rem;
                }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}

export default Results;
