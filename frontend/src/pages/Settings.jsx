import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Lock, Save, Camera, ArrowLeft, Sun, Moon, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';

function Settings() {
    const { token, login } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    
    const [profile, setProfile] = useState({
        name: '',
        email: ''
    });
    
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:5000/api/auth/profile', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data.status === 'success') {
                    setProfile({ name: res.data.data.name, email: res.data.data.email });
                }
            } catch (err) {
                console.error("Fetch profile err:", err);
                setError("Failed to load profile data.");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [token]);

    const handleProfileChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = (e) => {
        setPasswords({ ...passwords, [e.target.name]: e.target.value });
    };

    const handleThemeToggle = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        if (newTheme === 'light') {
            document.documentElement.classList.add('light-theme');
        } else {
            document.documentElement.classList.remove('light-theme');
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (passwords.newPassword && passwords.newPassword !== passwords.confirmPassword) {
            setError("New passwords do not match.");
            return;
        }

        if (passwords.newPassword && !passwords.currentPassword) {
            setError("Current password is required to set a new password.");
            return;
        }

        setSaving(true);
        try {
            const payload = { name: profile.name };
            if (passwords.newPassword) {
                payload.current_password = passwords.currentPassword;
                payload.new_password = passwords.newPassword;
            }

            const res = await axios.put('http://127.0.0.1:5000/api/auth/profile', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.data.status === 'success') {
                setMessage("Profile updated successfully!");
                setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
                
                // Update local storage user data seamlessly
                try {
                    const storedUserString = localStorage.getItem('user');
                    if (storedUserString) {
                        const storedUser = JSON.parse(storedUserString);
                        storedUser.name = res.data.name;
                        login(storedUser, token);
                    }
                } catch (e) {
                    console.error("Local sync error:", e);
                }
            }
        } catch (err) {
            console.error("Update profile err:", err);
            setError(err.response?.data?.error || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div className="spinner" style={{ width: 40, height: 40, border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    return (
        <div className="page-container animate-fade-in" style={{ paddingTop: '3rem', paddingBottom: '3rem', maxWidth: '800px' }}>
            <header style={{ marginBottom: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                    <Link to="/dashboard" className="btn btn-secondary" style={{ padding: '0.6rem' }}><ArrowLeft size={18} /></Link>
                    <h1 style={{ fontSize: '2.5rem', margin: 0, letterSpacing: '-0.02em' }}>Profile Settings</h1>
                </div>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Manage your personal information and adjust security settings.</p>
            </header>

            {message && <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '1rem 1.5rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{message}</div>}
            {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', padding: '1rem 1.5rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                
                {/* Appearance Block */}
                <div className="glass-card" style={{ padding: '2.5rem' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <Palette size={22} color="var(--accent)" /> Appearance
                    </h2>
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.3rem', margin: 0 }}>Interface Theme</h3>
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', margin: 0 }}>Select or toggle your lighting preference.</p>
                        </div>
                        <button 
                            type="button" 
                            className="btn btn-secondary" 
                            onClick={handleThemeToggle}
                            style={{ minWidth: '140px', justifyContent: 'center' }}
                        >
                            {theme === 'dark' ? <><Sun size={18} /> Light Mode</> : <><Moon size={18} /> Dark Mode</>}
                        </button>
                    </div>
                </div>

                {/* Profile Information Block */}
                <div className="glass-card" style={{ padding: '2.5rem' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <User size={22} color="var(--primary)" /> Personal Data
                    </h2>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2.5rem' }}>
                        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold', color: 'white', border: '2px solid var(--border)' }}>
                            {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <button type="button" className="btn btn-secondary" style={{ fontSize: '0.85rem' }} disabled>
                            <Camera size={16} /> Upload Avatar
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>Full Name</label>
                            <input 
                                type="text" 
                                name="name"
                                value={profile.name} 
                                onChange={handleProfileChange}
                                className="input-field" 
                                required 
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>Email Address</label>
                            <input 
                                type="email" 
                                name="email"
                                value={profile.email} 
                                className="input-field" 
                                style={{ background: 'rgba(255,255,255,0.01)', color: 'var(--text-muted)' }}
                                disabled 
                            />
                            <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.4rem', display: 'block' }}>Email cannot be changed.</small>
                        </div>
                    </div>
                </div>

                {/* Security Block */}
                <div className="glass-card" style={{ padding: '2.5rem' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <Lock size={22} color="var(--secondary)" /> Change Password
                    </h2>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>Current Password</label>
                            <input 
                                type="password" 
                                name="currentPassword"
                                value={passwords.currentPassword}
                                onChange={handlePasswordChange}
                                className="input-field" 
                                placeholder="Required if setting new password"
                            />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'row', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>New Password</label>
                                <input 
                                    type="password" 
                                    name="newPassword"
                                    value={passwords.newPassword}
                                    onChange={handlePasswordChange}
                                    className="input-field" 
                                    placeholder="Enter new password"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>Confirm Password</label>
                                <input 
                                    type="password" 
                                    name="confirmPassword"
                                    value={passwords.confirmPassword}
                                    onChange={handlePasswordChange}
                                    className="input-field" 
                                    placeholder="Retype password"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? 'Saving...' : <><Save size={18} /> Save Changes</>}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Settings;
