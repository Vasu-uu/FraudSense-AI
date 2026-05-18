import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Shield, AlertTriangle, CheckCircle, XCircle, ExternalLink,
  Clock, Globe, Lock, Download,
  Sparkles, ScanLine, Eye, MessageCircle, ArrowRight
} from 'lucide-react';

const scanStages = [
  { label: 'Checking domain reputation...', icon: Globe, duration: 800 },
  { label: 'Analyzing SSL certificate...', icon: Lock, duration: 700 },
  { label: 'Detecting phishing patterns...', icon: Search, duration: 900 },
  { label: 'Running AI analysis...', icon: Sparkles, duration: 1000 },
  { label: 'Generating recommendations...', icon: Shield, duration: 600 }
];

const mockResult = {
  url: '',
  riskScore: 87,
  riskLevel: 'dangerous',
  phishingProbability: 0.94,
  trustScore: 13,
  domainAge: '2 days',
  sslValid: false,
  blacklisted: true,
  indicators: [
    { type: 'urgent', severity: 'high', text: '"URGENT" language detected in page content' },
    { type: 'suspicious_url', severity: 'high', text: 'URL contains "paypal" in non-standard domain' },
    { type: 'ssl', severity: 'high', text: 'SSL certificate expired 3 days ago' },
    { type: 'redirect', severity: 'medium', text: 'Multiple redirect chains detected (3 hops)' },
    { type: 'form', severity: 'medium', text: 'Password field submits to external domain' },
    { type: 'hidden', severity: 'low', text: 'Hidden iframe detected in page source' }
  ],
  timeline: [
    { time: '0.0s', event: 'URL received for analysis', type: 'info' },
    { time: '0.3s', event: 'Domain registered 2 days ago — suspicious', type: 'warning' },
    { time: '0.6s', event: 'SSL certificate invalid', type: 'warning' },
    { time: '1.0s', event: 'Phishing pattern match: paypal impersonation', type: 'danger' },
    { time: '1.5s', event: 'AI confidence: 94% malicious', type: 'danger' },
    { time: '2.0s', event: 'Blacklisted on 3 threat intelligence feeds', type: 'danger' },
    { time: '2.5s', event: 'Recommendations generated', type: 'info' }
  ],
  recommendations: [
    { icon: XCircle, text: 'Do not enter any personal information on this page', severity: 'critical', color: '#ef4444' },
    { icon: Lock, text: 'Report this URL to your IT security team immediately', severity: 'critical', color: '#ef4444' },
    { icon: Shield, text: 'Block this domain at your network firewall level', severity: 'high', color: '#f59e0b' },
    { icon: ExternalLink, text: 'Visit the legitimate website directly by typing the URL', severity: 'high', color: '#f59e0b' }
  ],
  whois: {
    registrar: 'NameCheap, Inc.',
    created: '2026-05-16',
    expires: '2027-05-16',
    country: 'RU'
  },
  threatSources: ['VirusTotal', 'PhishTank', 'OpenPhish']
};

const RiskMeter = ({ score }) => {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const maxScore = 100;
  const offset = circumference - (score / maxScore) * circumference;
  const color = score > 70 ? '#ef4444' : score > 40 ? '#f59e0b' : '#10b981';

  return (
    <div style={{ position: 'relative', width: 180, height: 180, margin: '0 auto' }}>
      <svg width="180" height="180" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
        <motion.circle
          cx="90" cy="90" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round"
          initial={{ strokeDasharray: circumference, strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.8 }}
          style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'var(--font-heading)', color }}
        >
          {score}%
        </motion.div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Threat Risk</div>
      </div>
    </div>
  );
};

const IndicatorCard = ({ ind, index }) => {
  const severityColors = { high: '#ef4444', medium: '#f59e0b', low: '#3b82f6' };
  const color = severityColors[ind.severity];
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1.2 + index * 0.1 }}
      className="glass-card"
      style={{ padding: '1rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}
    >
      <div style={{
        width: 8, height: 8, borderRadius: '50%', background: color,
        marginTop: '0.4rem', flexShrink: 0, boxShadow: `0 0 8px ${color}40`
      }} />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color, fontWeight: 600 }}>{ind.severity}</span>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{ind.text}</p>
      </div>
    </motion.div>
  );
};

const Scanner = () => {
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [currentStage, setCurrentStage] = useState(0);
  const [scanComplete, setScanComplete] = useState(false);
  const [result, setResult] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const stageRef = useRef(null);

  const handleScan = () => {
    if (!url.trim()) return;
    setScanning(true);
    setScanComplete(false);
    setResult(null);
    setCurrentStage(0);
    setShowDetails(false);

    scanStages.forEach((stage, i) => {
      setTimeout(() => setCurrentStage(i + 1), scanStages.slice(0, i).reduce((a, s) => a + s.duration, 0));
    });

    const totalDuration = scanStages.reduce((a, s) => a + s.duration, 0);
    setTimeout(() => {
      setScanning(false);
      setScanComplete(true);
      setResult({ ...mockResult, url });
    }, totalDuration + 300);
  };

  const handleChatSend = () => {
    if (!chatMsg.trim()) return;
    setChatHistory(h => [...h, { role: 'user', text: chatMsg }]);
    const responses = {
      'safe': 'Based on the scan, this URL shows multiple phishing indicators including recent domain registration (2 days ago), invalid SSL, and blacklist matches. We strongly advise against visiting this site.',
      'phishing': 'Yes, this is a phishing attempt. The page impersonates a legitimate brand (PayPal) using a lookalike domain. Key red flags: the domain was registered 2 days ago, SSL is invalid, and login forms submit to an external server.'
    };
    const reply = responses[chatMsg.toLowerCase()] || 'FraudSense AI detected this as a high-risk phishing URL with 94% confidence. Key indicators: brand impersonation, suspicious domain age, invalid SSL certificate, and external form submission. Recommendations: do not enter credentials, report to IT security, and block the domain at your firewall.';
    setTimeout(() => setChatHistory(h => [...h, { role: 'assistant', text: reply }]), 500);
    setChatMsg('');
  };

  useEffect(() => {
    if (stageRef.current) stageRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [currentStage]);

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', width: '100%' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>URL Scanner</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Paste any URL to analyze it for phishing threats, malware, and security risks.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-panel"
        style={{ padding: '2rem', marginBottom: '2rem' }}
      >
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'stretch' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              className="input-cyber"
              placeholder="Enter URL to scan (e.g., https://example.com)"
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleScan()}
              disabled={scanning}
              style={{ height: '100%', paddingRight: '3rem' }}
            />
          </div>
          <motion.button
            className="btn-primary"
            onClick={handleScan}
            disabled={scanning || !url.trim()}
            whileTap={{ scale: 0.97 }}
            style={{ padding: '0 2rem', height: '100%', minHeight: 52, opacity: scanning || !url.trim() ? 0.6 : 1 }}
          >
            {scanning ? <ScanLine size={18} className="animate-spin-slow" /> : <Search size={18} />}
            {scanning ? 'Scanning...' : 'Scan URL'}
          </motion.button>
        </div>
      </motion.div>

      <AnimatePresence>
        {scanning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="glass-panel"
            style={{ padding: '2rem', marginBottom: '2rem' }}
          >
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 1.5rem' }}>
                <div className="radar-ring" style={{ width: 120, height: 120 }} />
                <div style={{ position: 'absolute', inset: '20%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.2), transparent)', animation: 'pulse-glow 1.5s ease-in-out infinite' }} />
                <Search size={28} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--accent-indigo)' }} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                <span className="text-gradient-primary">Analyzing URL</span>
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', wordBreak: 'break-all' }}>{url}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 500, margin: '0 auto' }}>
              {scanStages.map((stage, i) => {
                const Icon = stage.icon;
                const isActive = i === currentStage - 1;
                const isDone = i < currentStage - 1;
                return (
                  <motion.div
                    key={i} ref={i === currentStage - 1 ? stageRef : null}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '0.75rem 1rem', borderRadius: '10px',
                      background: isDone ? 'rgba(16,185,129,0.08)' : isActive ? 'rgba(99,102,241,0.1)' : 'transparent',
                      border: isActive ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{
                      width: 32, height: 32, borderRadius: 8,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: isDone ? 'rgba(16,185,129,0.15)' : isActive ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.03)'
                    }}>
                      {isDone ? <CheckCircle size={16} color="#10b981" /> : <Icon size={16} color={isActive ? 'var(--accent-indigo)' : 'var(--text-tertiary)'} />}
                    </div>
                    <span style={{
                      flex: 1, fontSize: '0.9rem',
                      color: isDone ? 'var(--safe)' : isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
                      fontWeight: isActive ? 500 : 400
                    }}>
                      {stage.label}
                    </span>
                    {isActive && <motion.div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid var(--accent-indigo)', borderTopColor: 'transparent', animation: 'spin-slow 0.8s linear infinite' }} />}
                    {isDone && <CheckCircle size={16} color="#10b981" />}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {scanComplete && result && (
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }} className="scan-results-grid">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }} className="glass-panel"
                style={{ textAlign: 'center', padding: '2rem', background: 'linear-gradient(135deg, rgba(239,68,68,0.05), rgba(239,68,68,0.02))', border: '1px solid rgba(239,68,68,0.2)' }}
              >
                <RiskMeter score={result.riskScore} />
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
                  style={{ marginTop: '1rem' }}
                >
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.3rem 1rem', borderRadius: 100,
                    background: 'rgba(239,68,68,0.15)', color: '#ef4444',
                    fontSize: '0.85rem', fontWeight: 600
                  }}>
                    <AlertTriangle size={14} />
                    DANGEROUS — Do Not Proceed
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Phishing Probability</span>
                  <motion.span
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.6 }}
                    style={{ fontWeight: 700, fontSize: '1.3rem', color: '#ef4444' }}
                  >
                    {result.phishingProbability * 100}%
                  </motion.span>
                </div>
                <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Trust Score</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: 80, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }} animate={{ width: `${result.trustScore}%` }}
                        transition={{ duration: 1, delay: 0.6, ease: 'easeOut' }}
                        style={{ height: '100%', borderRadius: 3, background: '#ef4444' }}
                      />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '1rem', color: '#ef4444' }}>{result.trustScore}%</span>
                  </div>
                </div>
                <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Domain Age</span>
                  <span style={{ fontWeight: 600, fontSize: '0.95rem', color: '#ef4444' }}>{result.domainAge}</span>
                </div>
                <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>SSL Certificate</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <XCircle size={14} color="#ef4444" />
                    <span style={{ fontWeight: 600, fontSize: '0.95rem', color: '#ef4444' }}>Invalid</span>
                  </div>
                </div>
                <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Blacklist Status</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <XCircle size={14} color="#ef4444" />
                    <span style={{ fontWeight: 600, fontSize: '0.95rem', color: '#ef4444' }}>Listed ({result.threatSources.length} sources)</span>
                  </div>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="glass-panel"
              style={{ marginBottom: '1.5rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={18} color="#ef4444" />
                  Threat Indicators
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>{result.indicators.length} found</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {result.indicators.map((ind, i) => <IndicatorCard key={i} ind={ind} index={i} />)}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
              className="glass-panel"
              style={{ marginBottom: '1.5rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Shield size={18} color="#f59e0b" />
                  Security Recommendations
                </h3>
              </div>
              <div className="recs-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {result.recommendations.map((rec, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 + i * 0.1 }}
                    className="glass-card"
                    style={{ padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}
                  >
                    <rec.icon size={18} color={rec.color} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <div>
                      <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: rec.color, fontWeight: 600, marginBottom: '0.2rem' }}>{rec.severity}</div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{rec.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
              className="glass-panel"
              style={{ marginBottom: '1.5rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} color="var(--accent-cyan)" />
                  Threat Detection Timeline
                </h3>
              </div>
              <div style={{ position: 'relative', paddingLeft: '2rem' }}>
                <div style={{ position: 'absolute', left: '0.5rem', top: 0, bottom: 0, width: 1, background: 'var(--border-light)' }} />
                {result.timeline.map((t, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 + i * 0.08 }}
                    style={{ display: 'flex', gap: '1rem', padding: '0.4rem 0', position: 'relative' }}
                  >
                    <div style={{
                      position: 'absolute', left: '-1.6rem', top: '0.7rem',
                      width: 8, height: 8, borderRadius: '50%',
                      background: t.type === 'danger' ? '#ef4444' : t.type === 'warning' ? '#f59e0b' : 'var(--accent-indigo)',
                      boxShadow: `0 0 6px ${t.type === 'danger' ? '#ef4444' : t.type === 'warning' ? '#f59e0b' : 'var(--accent-indigo)'}40`
                    }} />
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', minWidth: 40 }}>{t.time}</div>
                    <div style={{
                      fontSize: '0.85rem', color: 'var(--text-primary)',
                      background: t.type === 'danger' ? 'rgba(239,68,68,0.08)' : t.type === 'warning' ? 'rgba(245,158,11,0.08)' : 'transparent',
                      padding: '0.15rem 0.5rem', borderRadius: 6
                    }}>{t.event}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}
              style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}
            >
              <button className="btn-secondary">
                <Download size={16} /> Export PDF Report
              </button>
              <button className="btn-secondary" onClick={() => setShowChat(!showChat)}>
                <MessageCircle size={16} /> Ask AI Assistant
              </button>
              <button className="btn-secondary" onClick={() => setShowDetails(!showDetails)}>
                <Eye size={16} /> {showDetails ? 'Hide' : 'Show'} Technical Details
              </button>
            </motion.div>

            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="glass-panel"
                  style={{ marginTop: '1.5rem', overflow: 'hidden' }}
                >
                  <h3 style={{ fontSize: '1rem', marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>Technical Scan Details</h3>
                  <pre style={{
                    fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)',
                    lineHeight: 1.8, overflowX: 'auto',
                    background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: 'var(--radius-md)'
                  }}>
{`{
  "url": "${result.url}",
  "risk_score": ${result.riskScore},
  "risk_level": "${result.riskLevel}",
  "phishing_probability": ${result.phishingProbability},
  "indicators_detected": ${result.indicators.length},
  "threat_sources": ${JSON.stringify(result.threatSources)},
  "domain_info": {
    "registrar": "${result.whois.registrar}",
    "created": "${result.whois.created}",
    "country": "${result.whois.country}",
    "age": "${result.domainAge}"
  },
  "analysis_time": "2.5s",
  "model_version": "fraudsense-v3.0"
}`}
                  </pre>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showChat && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="glass-panel"
                  style={{ marginTop: '1.5rem' }}
                >
                  <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MessageCircle size={16} color="var(--accent-cyan)" />
                    FraudSense AI Assistant
                  </h3>
                  <div style={{ maxHeight: 300, overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {chatHistory.length === 0 && (
                      <div style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>
                        Ask me about this scan result. For example: "Is this safe?" or "Why was this flagged?"
                      </div>
                    )}
                    {chatHistory.map((msg, i) => (
                      <div key={i} style={{
                        alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '80%',
                        padding: '0.75rem 1rem',
                        borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: msg.role === 'user' ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                        fontSize: '0.85rem', lineHeight: 1.6
                      }}>
                        {msg.text}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      className="input-cyber"
                      placeholder="Ask about this scan..."
                      value={chatMsg}
                      onChange={e => setChatMsg(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleChatSend()}
                      style={{ padding: '0.75rem 1rem', fontSize: '0.9rem' }}
                    />
                    <button className="btn-primary" onClick={handleChatSend} style={{ padding: '0 1.5rem' }}>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Scanner;
