import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

function Signup() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await axios.post('http://127.0.0.1:5000/api/auth/register', {
                name,
                email,
                password
            });

            if (response.data.status === 'success') {
                login(response.data.user, response.data.token);
                navigate('/dashboard');
            }
        } catch (err) {
            console.error('Signup error:', err);
            setError(err.response?.data?.error || 'Failed to create account. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '1.5rem', background: 'transparent' }} className="animate-fade-in">
            <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '3.5rem 2.5rem', position: 'relative', overflow: 'hidden' }}>
                <div style={{ width: 180, height: 180, background: 'var(--secondary)', filter: 'blur(90px)', position: 'absolute', bottom: '-60px', left: '-60px', opacity: 0.2, zIndex: 0 }}></div>

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                        <div style={{ width: 56, height: 56, borderRadius: '16px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', boxShadow: '0 8px 16px rgba(0,0,0,0.3)' }}>
                            <span style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold' }}>L</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>Join LectureMind</h1>
                        <p style={{ color: 'var(--text-dim)', fontSize: '1rem' }}>Start your journey to smarter studying today</p>
                    </div>

                    {error && (
                        <div style={{ color: '#FF4D4D', marginBottom: '1.5rem', textAlign: 'center', backgroundColor: 'rgba(255, 77, 77, 0.08)', padding: '0.8rem', borderRadius: '10px', border: '1px solid rgba(255, 77, 77, 0.2)', fontSize: '0.9rem' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.6rem', fontSize: '0.9rem', color: 'var(--text-dim)', fontWeight: 500 }}>Full Name</label>
                            <input
                                type="text"
                                className="input-field"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.6rem', fontSize: '0.9rem', color: 'var(--text-dim)', fontWeight: 500 }}>Email Address</label>
                            <input
                                type="email"
                                className="input-field"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.6rem', fontSize: '0.9rem', color: 'var(--text-dim)', fontWeight: 500 }}>Create Password</label>
                            <input
                                type="password"
                                className="input-field"
                                placeholder="Min. 8 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', marginTop: '1rem' }} disabled={loading}>
                            {loading ? 'Creating Account...' : 'Get Started'}
                        </button>
                    </form>

                    <div style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.95rem', color: 'var(--text-dim)' }}>
                        Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, marginLeft: '0.4rem' }}>Sign In</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Signup;
