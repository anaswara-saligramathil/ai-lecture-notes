import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, BookOpen, FileText, Layers, HelpCircle, Library, Settings, LogOut, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLecture } from '../context/LectureContext';

const Sidebar = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    
    const handleLogout = () => {
        const confirmLogout = window.confirm("Are you sure you want to log out?");
        if (confirmLogout) {
            logout();
            navigate('/', { replace: true });
        }
    };
    
    return (
        <aside style={{
            width: '260px',
            height: '100vh',
            boxSizing: 'border-box',
            overflowY: 'auto',
            position: 'fixed',
            left: 0,
            top: 0,
            padding: '2rem 0',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 50,
            background: 'var(--bg-card)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)'
        }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '3rem', padding: '0 1.5rem' }}>
                <div style={{ background: 'var(--primary)', borderRadius: '8px', padding: '8px', display: 'flex' }}>
                    <BookOpen color="white" size={20} />
                </div>
                <h1 style={{ margin: 0, fontSize: '1.25rem', letterSpacing: '-0.02em', color: 'white' }}>StudyKit AI</h1>
            </Link>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 10px 24px', fontWeight: 600 }}>Menu</p>
                
                <NavLink to="/dashboard" style={({isActive}) => ({
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px 12px 20px', 
                    borderRadius: '0 12px 12px 0', textDecoration: 'none', 
                    color: isActive ? 'white' : 'var(--text-dim)', 
                    background: isActive ? 'linear-gradient(90deg, rgba(6, 182, 212, 0.15) 0%, rgba(6, 182, 212, 0.05) 100%)' : 'transparent', 
                    fontWeight: isActive ? 700 : 400, 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
                    borderLeft: isActive ? '4px solid var(--primary)' : '4px solid transparent',
                    boxShadow: isActive ? '8px 0 20px -10px rgba(6, 182, 212, 0.3)' : 'none',
                    marginRight: '10px'
                })}>
                    {({isActive}) => <><LayoutDashboard size={20} color={isActive ? "var(--primary)" : "currentColor"} /> Dashboard</>}
                </NavLink>

                <NavLink to="/upload" style={({isActive}) => ({
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px 12px 20px', 
                    borderRadius: '0 12px 12px 0', textDecoration: 'none', 
                    color: isActive ? 'white' : 'var(--text-dim)', 
                    background: isActive ? 'linear-gradient(90deg, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.05) 100%)' : 'transparent', 
                    fontWeight: isActive ? 700 : 400, 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
                    borderLeft: isActive ? '4px solid var(--secondary)' : '4px solid transparent',
                    boxShadow: isActive ? '8px 0 20px -10px rgba(59, 130, 246, 0.3)' : 'none',
                    marginRight: '10px'
                })}>
                    {({isActive}) => <><UploadCloud size={20} color={isActive ? "var(--secondary)" : "currentColor"} /> Upload & Record</>}
                </NavLink>

                <NavLink to="/lectures" style={({isActive}) => ({
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px 12px 20px', 
                    borderRadius: '0 12px 12px 0', textDecoration: 'none', 
                    color: isActive ? 'white' : 'var(--text-dim)', 
                    background: isActive ? 'linear-gradient(90deg, rgba(217, 70, 239, 0.15) 0%, rgba(217, 70, 239, 0.05) 100%)' : 'transparent', 
                    fontWeight: isActive ? 700 : 400, 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
                    borderLeft: isActive ? '4px solid var(--accent)' : '4px solid transparent',
                    boxShadow: isActive ? '8px 0 20px -10px rgba(217, 70, 239, 0.3)' : 'none',
                    marginRight: '10px'
                })}>
                    {({isActive}) => <><BookOpen size={20} color={isActive ? "var(--accent)" : "currentColor"} /> Lectures</>}
                </NavLink>

                <NavLink to="/library" style={({isActive}) => ({
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px 12px 20px', 
                    borderRadius: '0 12px 12px 0', textDecoration: 'none', 
                    color: isActive ? 'white' : 'var(--text-dim)', 
                    background: isActive ? 'linear-gradient(90deg, rgba(6, 182, 212, 0.15) 0%, rgba(6, 182, 212, 0.05) 100%)' : 'transparent', 
                    fontWeight: isActive ? 700 : 400, 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
                    borderLeft: isActive ? '4px solid var(--primary)' : '4px solid transparent',
                    boxShadow: isActive ? '8px 0 20px -10px rgba(6, 182, 212, 0.3)' : 'none',
                    marginRight: '10px'
                })}>
                    {({isActive}) => <><Library size={20} color={isActive ? "var(--primary)" : "currentColor"} /> Library</>}
                </NavLink>

                <NavLink to="/analytics" style={({isActive}) => ({
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px 12px 20px', 
                    borderRadius: '0 12px 12px 0', textDecoration: 'none', 
                    color: isActive ? 'white' : 'var(--text-dim)', 
                    background: isActive ? 'linear-gradient(90deg, rgba(245, 158, 11, 0.15) 0%, rgba(245, 158, 11, 0.05) 100%)' : 'transparent', 
                    fontWeight: isActive ? 700 : 400, 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
                    borderLeft: isActive ? '4px solid var(--warning)' : '4px solid transparent',
                    boxShadow: isActive ? '8px 0 20px -10px rgba(245, 158, 11, 0.3)' : 'none',
                    marginRight: '10px'
                })}>
                    {({isActive}) => <><BarChart3 size={20} color={isActive ? "var(--warning)" : "currentColor"} /> Analytics</>}
                </NavLink>
            </nav>

            <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1.5rem', padding: '0 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem', padding: '0 10px' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', fontSize: '1rem', fontWeight: 600, color: 'white' }}>
                        {user?.name?.[0] || 'U'}
                    </div>
                    <div>
                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 500, color: 'white' }}>{user?.name || 'User'}</p>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pro Member</p>
                    </div>
                </div>

                <Link to="/settings" className="btn-secondary" style={{ padding: '8px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', fontSize: '0.85rem', width: '100%', boxSizing: 'border-box', border: 'none' }}>
                    <Settings size={18} /> Settings
                </Link>
                <button 
                    onClick={handleLogout} 
                    className="btn-secondary" 
                    style={{ 
                        border: '1px solid var(--border)', 
                        background: 'transparent', 
                        padding: '10px 16px', 
                        borderRadius: '8px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px', 
                        color: 'var(--text-dim)', 
                        fontSize: '0.9rem', 
                        fontWeight: '500', 
                        width: '100%', 
                        cursor: 'pointer', 
                        textAlign: 'left', 
                        transition: 'all 0.3s ease' 
                    }}
                    onMouseEnter={(e) => { 
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)'; 
                        e.currentTarget.style.color = 'var(--error)';
                        e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.2)';
                    }}
                    onMouseLeave={(e) => { 
                        e.currentTarget.style.background = 'transparent'; 
                        e.currentTarget.style.color = 'var(--text-dim)';
                        e.currentTarget.style.borderColor = 'var(--border)';
                    }}
                >
                    <LogOut size={18} /> Log Out
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
