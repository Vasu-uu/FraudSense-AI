import { NavLink, Link } from 'react-router-dom';
import { Shield, Search, Activity, BookOpen, ChevronLeft, Moon, Sun, PanelLeftClose, PanelLeft } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getLocalHistory } from '../services/fraudSenseApi';

const Sidebar = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [collapsed, setCollapsed] = useState(false);
  const [recentScans, setRecentScans] = useState(() => getLocalHistory().slice(0, 3));

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const refreshScans = () => setRecentScans(getLocalHistory().slice(0, 3));
    window.addEventListener('storage', refreshScans);
    window.addEventListener('fraudsense-history-updated', refreshScans);
    return () => {
      window.removeEventListener('storage', refreshScans);
      window.removeEventListener('fraudsense-history-updated', refreshScans);
    };
  }, []);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  const riskColor = (level) => level === 'Dangerous' ? 'var(--dangerous)' : level === 'Suspicious' ? 'var(--suspicious)' : 'var(--safe)';

  const linkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.85rem 1rem',
    borderRadius: '12px',
    textDecoration: 'none',
    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
    background: isActive ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
    border: isActive ? '1px solid rgba(99, 102, 241, 0.25)' : '1px solid transparent',
    fontWeight: isActive ? 600 : 500,
    fontSize: '0.9rem',
    transition: 'all 0.2s ease',
    position: 'relative',
    overflow: 'hidden'
  });

  return (
    <aside className="app-sidebar" style={{
      width: collapsed ? '72px' : '270px',
      background: 'var(--bg-panel)',
      backdropFilter: 'var(--glass-blur)',
      WebkitBackdropFilter: 'var(--glass-blur)',
      borderRight: '1px solid var(--border-light)',
      height: '100vh',
      position: 'sticky',
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      padding: collapsed ? '1.5rem 0.75rem' : '1.5rem 1rem',
      transition: 'width 0.3s ease, padding 0.3s ease',
      zIndex: 50,
      overflow: 'hidden'
    }}>
      <div style={{
        padding: collapsed ? '0 0.25rem' : '0 0.75rem',
        marginBottom: '2.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between'
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <Shield size={18} color="#fff" />
          </div>
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, fontFamily: 'var(--font-heading)', letterSpacing: '-0.03em', lineHeight: 1.2, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                FraudSense
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, whiteSpace: 'nowrap' }}>
                Enterprise Security
              </div>
            </div>
          )}
        </Link>
        {!collapsed && (
          <button onClick={() => setCollapsed(true)} className="btn-ghost" style={{
            padding: '0.3rem', borderRadius: '8px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0
          }}>
            <PanelLeftClose size={16} />
          </button>
        )}
      </div>
      {collapsed && (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <button onClick={() => setCollapsed(false)} className="btn-ghost" style={{
            padding: '0.3rem', borderRadius: '8px', cursor: 'pointer'
          }}>
            <PanelLeft size={16} />
          </button>
        </div>
      )}

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
        <NavLink to="/app" end style={linkStyle}>
          <Search size={18} style={{ flexShrink: 0 }} />
          {!collapsed && <span>URL Scanner</span>}
        </NavLink>
        <NavLink to="/app/analytics" style={linkStyle}>
          <Activity size={18} style={{ flexShrink: 0 }} />
          {!collapsed && <span>Threat Analytics</span>}
        </NavLink>
        <NavLink to="/app/education" style={linkStyle}>
          <BookOpen size={18} style={{ flexShrink: 0 }} />
          {!collapsed && <span>Scam Education</span>}
        </NavLink>
        {!collapsed && (
          <>
            <div style={{ margin: '0.75rem 0.75rem 0.5rem', height: 1, background: 'var(--border-light)' }} />
            <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-tertiary)', fontWeight: 600 }}>
              Recent Scans
            </div>
            {recentScans.length ? recentScans.map(scan => (
              <div key={scan.scanId} style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                padding: '0.6rem 0.75rem', borderRadius: '8px',
                color: 'var(--text-secondary)', fontSize: '0.85rem',
                transition: 'all 0.2s ease', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: riskColor(scan.riskLevel), flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{scan.domain}</span>
              </div>
            )) : (
              <div style={{ padding: '0.6rem 0.75rem', color: 'var(--text-tertiary)', fontSize: '0.82rem', lineHeight: 1.5 }}>
                Run a scan to pin recent domains here.
              </div>
            )}
          </>
        )}
      </nav>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <button onClick={toggleTheme} className="btn-ghost" style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.75rem', borderRadius: '10px',
          cursor: 'pointer', justifyContent: collapsed ? 'center' : 'flex-start'
        }}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {!collapsed && <span style={{ fontSize: '0.85rem' }}>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>
        <Link to="/" style={{
          display: 'flex', alignItems: 'center', gap: '0.6rem',
          padding: '0.75rem', borderRadius: '10px', textDecoration: 'none',
          color: 'var(--text-tertiary)', fontSize: '0.85rem',
          transition: 'color 0.2s', justifyContent: collapsed ? 'center' : 'flex-start'
        }}>
          <ChevronLeft size={16} />
          {!collapsed && <span>Back to Home</span>}
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
