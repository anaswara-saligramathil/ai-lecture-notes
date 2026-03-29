import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { useLecture } from '../context/LectureContext';

function shuffleArray(array) {
  let shuffled = array.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function Quiz() {
    const { currentLecture } = useLecture();
    const rawQuiz = currentLecture?.quiz || [];
    const [quiz, setQuiz] = useState([]);
    const [currentQ, setCurrentQ] = useState(0);
    const [score, setScore] = useState(0);
    const [showResults, setShowResults] = useState(false);
    const [selectedOpt, setSelectedOpt] = useState(null);
    const [isAnswered, setIsAnswered] = useState(false);

    React.useEffect(() => {
        if (rawQuiz.length > 0) {
            setQuiz(shuffleArray(rawQuiz));
        }
    }, [rawQuiz]);

    React.useEffect(() => {
        if (showResults && currentLecture) {
            const percentage = Math.round((score / quiz.length) * 100);
            const pastScores = JSON.parse(localStorage.getItem('quizHistory')) || [];
            pastScores.push({
                lectureId: currentLecture.lecture_id,
                title: currentLecture.title,
                score: percentage,
                date: new Date().toISOString()
            });
            localStorage.setItem('quizHistory', JSON.stringify(pastScores));
        }
    }, [showResults]);

    const handleSelect = (idx) => {
        if (isAnswered) return;
        setSelectedOpt(idx);
        setIsAnswered(true);

        if (idx === quiz[currentQ].answer) {
            setScore(s => s + 1);
        }
    };

    const nextQuestion = () => {
        if (currentQ < quiz.length - 1) {
            setCurrentQ(c => c + 1);
            setSelectedOpt(null);
            setIsAnswered(false);
        } else {
            setShowResults(true);
        }
    };

    const resetQuiz = () => {
        setQuiz(shuffleArray(rawQuiz));
        setCurrentQ(0);
        setScore(0);
        setShowResults(false);
        setSelectedOpt(null);
        setIsAnswered(false);
    };

    if (!currentLecture) {
        return (
            <div className="page-container" style={{ paddingTop: '6rem', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '2rem' }}>No lecture selected.</h2>
                <Link to="/lectures" className="btn btn-primary">Go to Lectures (Library)</Link>
            </div>
        );
    }

    if (!quiz || quiz.length === 0) {
        return (
            <div className="page-container" style={{ paddingTop: '6rem', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '2rem' }}>No quiz questions found.</h2>
                <Link to="/transcript" className="btn btn-primary">Back to Transcript</Link>
            </div>
        );
    }

    if (showResults) {
        const percentage = Math.round((score / quiz.length) * 100);
        return (
            <div className="page-container animate-fade-in" style={{ paddingTop: '6rem', textAlign: 'center' }}>
                <div className="glass-card" style={{ maxWidth: 650, margin: '0 auto', padding: '4rem 3rem', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: -50, left: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(var(--primary-rgb), 0.1)', filter: 'blur(50px)' }}></div>

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{
                            width: 120,
                            height: 120,
                            borderRadius: '50%',
                            border: `4px solid ${percentage >= 70 ? 'var(--secondary)' : 'var(--primary)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 2rem',
                            fontSize: '2.5rem',
                            fontWeight: '800',
                            color: percentage >= 70 ? 'var(--secondary)' : 'var(--primary)',
                            boxShadow: `0 0 30px rgba(${percentage >= 70 ? 'var(--secondary-rgb)' : 'var(--primary-rgb)'}, 0.2)`
                        }}>
                            {percentage}%
                        </div>

                        <h2 style={{ fontSize: '2.2rem', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
                            {percentage >= 70 ? 'Excellent Work!' : 'Keep Learning!'}
                        </h2>
                        <p style={{ color: 'var(--text-dim)', fontSize: '1.2rem', marginBottom: '3rem' }}>
                            You successfully answered {score} out of {quiz.length} questions correctly.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                            <button className="btn btn-primary" onClick={resetQuiz} style={{ padding: '1.2rem' }}>
                                Retake Quiz
                            </button>
                            <Link to="/transcript" className="btn btn-secondary" style={{ padding: '1.2rem' }}>
                                Back to Transcript
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const q = quiz[currentQ];

    return (
        <div className="page-container animate-fade-in" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
            <div style={{ maxWidth: 900, margin: '0 auto' }}>
                <header style={{ marginBottom: '3rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                        <Link to="/transcript" className="btn btn-secondary" style={{ padding: '0.6rem 1.2rem' }}>
                            <ArrowLeft size={18} /> Exit
                        </Link>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Question</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{currentQ + 1} <span style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>/ {quiz.length}</span></div>
                        </div>
                    </div>
                    <div style={{ width: '100%', height: 6, background: 'var(--bg-card)', borderRadius: 10, overflow: 'hidden' }}>
                        <div style={{ width: `${((currentQ + 1) / quiz.length) * 100}%`, height: '100%', background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)', transition: 'width 0.4s' }} />
                    </div>
                </header>

                <div className="glass-card" style={{ padding: '4rem', marginBottom: '2rem', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem 1rem', background: 'rgba(var(--primary-rgb), 0.1)', color: 'var(--primary)', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                            {q.type === 'MCQ' ? 'MULTIPLE CHOICE' : 'TRUE / FALSE'}
                        </div>
                        {q.difficulty && (
                           <div style={{
                               display: 'inline-flex', alignItems: 'center', padding: '0.5rem 1rem',
                               background: q.difficulty === 'Hard' ? 'rgba(255, 77, 77, 0.1)' : q.difficulty === 'Medium' ? 'rgba(255, 170, 0, 0.1)' : 'rgba(5, 150, 105, 0.1)',
                               color: q.difficulty === 'Hard' ? 'var(--error)' : q.difficulty === 'Medium' ? 'var(--warning)' : '#10b981',
                               borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold', border: `1px solid ${q.difficulty === 'Hard' ? 'rgba(255, 77, 77, 0.2)' : q.difficulty === 'Medium' ? 'rgba(255, 170, 0, 0.2)' : 'rgba(5, 150, 105, 0.2)'}`
                           }}>
                               Difficulty: {q.difficulty}
                           </div>
                        )}
                    </div>
                    <h2 style={{ fontSize: '2.2rem', marginBottom: '3rem', lineHeight: '1.3', fontWeight: '700', letterSpacing: '-0.01em' }}>{q.question}</h2>

                    <div style={{ display: 'grid', gap: '1.2rem' }}>
                        {q.options.map((opt, idx) => {
                            let status = 'default';
                            if (isAnswered) {
                                if (idx === q.answer) status = 'correct';
                                else if (idx === selectedOpt) status = 'incorrect';
                            } else if (idx === selectedOpt) {
                                status = 'selected';
                            }

                            const statusColors = {
                                default: { border: 'var(--border)', bg: 'rgba(255,255,255,0.02)', shadow: 'none' },
                                selected: { border: 'var(--primary)', bg: 'rgba(var(--primary-rgb), 0.05)', shadow: '0 0 15px rgba(var(--primary-rgb), 0.1)' },
                                correct: { border: 'var(--secondary)', bg: 'rgba(var(--secondary-rgb), 0.1)', shadow: '0 0 20px rgba(var(--secondary-rgb), 0.1)' },
                                incorrect: { border: 'var(--error)', bg: 'rgba(255, 77, 77, 0.1)', shadow: '0 0 20px rgba(255, 77, 77, 0.1)' }
                            };

                            return (
                                <button
                                    key={idx}
                                    className="btn"
                                    onClick={() => handleSelect(idx)}
                                    style={{
                                        textAlign: 'left',
                                        padding: '1.5rem 2rem',
                                        justifyContent: 'flex-start',
                                        border: `1px solid ${statusColors[status].border}`,
                                        background: statusColors[status].bg,
                                        boxShadow: statusColors[status].shadow,
                                        borderRadius: '20px',
                                        width: '100%',
                                        transition: 'all 0.2s',
                                        transform: status === 'selected' ? 'scale(1.01)' : 'scale(1)'
                                    }}
                                >
                                    <div style={{
                                        minWidth: '36px',
                                        height: '36px',
                                        borderRadius: '10px',
                                        background: status === 'default' ? 'var(--bg-card)' : 'transparent',
                                        border: `1px solid ${statusColors[status].border}`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginRight: '1.5rem',
                                        fontWeight: '800',
                                        color: status === 'default' ? 'var(--text-dim)' : 'inherit'
                                    }}>
                                        {String.fromCharCode(65 + idx)}
                                    </div>
                                    <span style={{ flex: 1, fontSize: '1.15rem', fontWeight: '500' }}>{opt}</span>
                                    {status === 'correct' && <CheckCircle size={24} color="var(--secondary)" />}
                                    {status === 'incorrect' && <XCircle size={24} color="var(--error)" />}
                                </button>
                            );
                        })}
                    </div>

                    {isAnswered && q.explanation && (
                        <div className="animate-fade-in" style={{ marginTop: '2.5rem', padding: '1.5rem', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', borderLeft: '4px solid var(--primary)', border: '1px solid var(--border)' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.8rem', fontWeight: '800', letterSpacing: '0.05em' }}>Explanation</div>
                            <p style={{ margin: 0, fontSize: '1.1rem', lineHeight: '1.6', color: 'var(--text-main)' }}>{q.explanation}</p>
                        </div>
                    )}
                </div>

                {isAnswered && (
                    <div style={{ textAlign: 'center' }} className="animate-fade-in">
                        <button className="btn btn-primary" onClick={nextQuestion} style={{ minWidth: 250, padding: '1.2rem', fontSize: '1.1rem', boxShadow: '0 10px 30px rgba(var(--primary-rgb), 0.3)' }}>
                            {currentQ < quiz.length - 1 ? 'Continue to Next' : 'Finish Quiz'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Quiz;
