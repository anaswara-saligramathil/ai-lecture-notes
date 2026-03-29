import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft, ArrowLeft, RotateCcw } from 'lucide-react';
import { useLecture } from '../context/LectureContext';

// CSS specifically for the flipping animation can reside in the component temporarily
// CSS specifically for the flipping animation
const flipStyle = `
  .flashcard-container {
    perspective: 2000px;
    width: 100%;
    max-width: 650px;
    height: 450px;
    margin: 0 auto;
    cursor: pointer;
  }
  .flashcard {
    width: 100%;
    height: 100%;
    position: relative;
    transition: transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    transform-style: preserve-3d;
  }
  .flashcard.flipped {
    transform: rotateY(180deg);
  }
  .flashcard-face {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 3rem;
    border-radius: 24px;
    text-align: center;
    background: var(--bg-card);
    backdrop-filter: blur(20px);
    border: 1px solid var(--border);
    box-shadow: 0 20px 50px rgba(0,0,0,0.3);
  }
  .flashcard-front {
    background: linear-gradient(135deg, rgba(var(--primary-rgb), 0.05), rgba(var(--secondary-rgb), 0.05));
  }
  .flashcard-back {
    transform: rotateY(180deg);
    background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.05), rgba(var(--primary-rgb), 0.05));
    border-color: var(--primary);
  }
  .face-label {
    position: absolute;
    top: 2rem;
    left: 2rem;
    font-size: 0.8rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.2rem;
    color: var(--primary);
    opacity: 0.6;
  }
`;

function Flashcards() {
    const { currentLecture } = useLecture();
    const cards = currentLecture?.flashcards || [];
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    const handleNext = () => {
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % cards.length);
        }, 150);
    };

    const handlePrev = () => {
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
        }, 150);
    };

    if (!currentLecture) {
        return (
            <div className="page-container animate-fade-in" style={{ paddingTop: '6rem', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '2rem' }}>No lecture selected.</h2>
                <Link to="/lectures" className="btn btn-primary">Go to Lectures (Library)</Link>
            </div>
        );
    }

    if (!cards || cards.length === 0) {
        return (
            <div className="page-container animate-fade-in" style={{ paddingTop: '6rem', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '2rem' }}>No flashcards generated for this lecture.</h2>
                <Link to="/transcript" className="btn btn-primary">Back to Transcript</Link>
            </div>
        );
    }

    return (
        <div className="page-container animate-fade-in" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
            <style>{flipStyle}</style>

            <header style={{ marginBottom: '4rem', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                    <Link to="/transcript" className="btn btn-secondary" style={{ padding: '0.6rem 1.2rem', borderRadius: '12px' }}>
                        <ArrowLeft size={18} /> Back
                    </Link>
                </div>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', letterSpacing: '-0.02em' }}>{currentLecture.title}</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Test your retention of the core lecture concepts</p>

                <div style={{ marginTop: '2.5rem', maxWidth: '600px', margin: '2.5rem auto 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                        <span>Progress</span>
                        <span>{currentIndex + 1} of {cards.length} Cards</span>
                    </div>
                    <div style={{ width: '100%', height: 6, background: 'var(--bg-card)', borderRadius: 10, overflow: 'hidden' }}>
                        <div style={{ width: `${((currentIndex + 1) / cards.length) * 100}%`, height: '100%', background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)', transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }} />
                    </div>
                </div>
            </header>

            <div className="flashcard-container" onClick={() => setIsFlipped(!isFlipped)}>
                <div className={`flashcard ${isFlipped ? 'flipped' : ''}`}>
                    <div className="flashcard-face flashcard-front">
                        <div className="face-label">Concept</div>
                        <h2 style={{ fontSize: '2.2rem', color: 'var(--text-main)', lineHeight: '1.3', fontWeight: '700' }}>
                            {cards[currentIndex].q}
                        </h2>
                        <div style={{ position: 'absolute', bottom: '2rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <RotateCcw size={14} /> Tap to reveal answer
                        </div>
                    </div>
                    <div className="flashcard-face flashcard-back">
                        <div className="face-label" style={{ color: 'var(--accent)' }}>Explanation</div>
                        <p style={{ fontSize: '1.4rem', color: 'var(--text-main)', lineHeight: '1.6', fontWeight: '500' }}>
                            {cards[currentIndex].a}
                        </p>
                        <div style={{ position: 'absolute', bottom: '2rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <RotateCcw size={14} /> Tap to view question
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '4rem' }}>
                <button className="btn btn-secondary" onClick={handlePrev} style={{ width: 140, padding: '1rem' }}>
                    <ChevronLeft size={20} /> Earlier
                </button>
                <button className="btn btn-primary" onClick={handleNext} style={{ width: 140, padding: '1rem' }}>
                    Next Concept <ChevronRight size={20} />
                </button>
            </div>
        </div>
    );
}

export default Flashcards;
