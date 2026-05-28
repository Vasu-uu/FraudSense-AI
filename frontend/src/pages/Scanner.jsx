import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Shield, AlertTriangle, CheckCircle, XCircle, ExternalLink,
  Clock, Globe, Lock, Download, Sparkles, ScanLine, Eye, MessageCircle,
  ArrowRight, Layers, History, ServerCrash, FileText
} from 'lucide-react';
import {
  batchScanUrls,
  getLocalHistory,
  saveScanToLocalHistory,
  scanUrl
} from '../services/fraudSenseApi';
import { downloadScanReport } from '../services/reportExport';

const scanStages = [
  { label: 'Normalizing URL and extracting features...', icon: Globe },
  { label: 'Evaluating phishing rules...', icon: Lock },
  { label: 'Running ML risk model...', icon: Search },
  { label: 'Checking threat intelligence signals...', icon: Sparkles },
  { label: 'Building explanation and report...', icon: Shield }
];

const riskPalette = {
  Safe: { color: '#10b981', icon: CheckCircle, label: 'Safe - Low Risk' },
  Suspicious: { color: '#f59e0b', icon: AlertTriangle, label: 'Suspicious - Review Carefully' },
  Dangerous: { color: '#ef4444', icon: XCircle, label: 'Dangerous - Do Not Proceed' }
};

const RiskMeter = ({ score }) => {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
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
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'var(--font-heading)', color }}>{score}%</div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Threat Risk</div>
      </div>
    </div>
  );
};

const IndicatorCard = ({ indicator, index }) => {
  const severityColors = { high: '#ef4444', medium: '#f59e0b', low: '#3b82f6' };
  const color = severityColors[indicator.severity] || severityColors.low;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card"
      style={{ padding: '1rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}
    >
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, marginTop: '0.45rem', flexShrink: 0, boxShadow: `0 0 8px ${color}40` }} />
      <div>
        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color, fontWeight: 600, marginBottom: '0.2rem' }}>{indicator.severity}</div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{indicator.text}</p>
      </div>
    </motion.div>
  );
};

const MetricCard = ({ label, value, color = 'var(--text-primary)', children }) => (
  <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{label}</span>
    {children || <span style={{ fontWeight: 700, fontSize: '1rem', color, textAlign: 'right' }}>{value}</span>}
  </div>
);

function parseBatchUrls(value) {
  return value
    .split(/\n|,/)
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 25);
}

function recommendationsFor(result) {
  if (result.riskLevel === 'Dangerous') {
    return [
      { icon: XCircle, text: 'Do not enter credentials, payment data, OTPs, or personal information.', severity: 'critical', color: '#ef4444' },
      { icon: Shield, text: 'Report the URL to your security team or browser safe browsing provider.', severity: 'high', color: '#f59e0b' },
      { icon: Lock, text: 'Block the domain at DNS, proxy, or email gateway controls.', severity: 'high', color: '#f59e0b' },
      { icon: ExternalLink, text: 'Visit the real service by typing the known domain manually.', severity: 'medium', color: '#3b82f6' }
    ];
  }

  if (result.riskLevel === 'Suspicious') {
    return [
      { icon: AlertTriangle, text: 'Verify the sender or source before opening this URL.', severity: 'medium', color: '#f59e0b' },
      { icon: Shield, text: 'Avoid submitting sensitive data until the domain is confirmed.', severity: 'medium', color: '#f59e0b' },
      { icon: FileText, text: 'Review the indicators and keep the report with the incident notes.', severity: 'low', color: '#3b82f6' }
    ];
  }

  return [
    { icon: CheckCircle, text: 'No major phishing indicators were detected in this scan.', severity: 'low', color: '#10b981' },
    { icon: Shield, text: 'Continue normal caution with downloads, logins, and payment prompts.', severity: 'low', color: '#3b82f6' }
  ];
}

function assistantReply(message, result) {
  const text = message.toLowerCase();
  const topIndicators = result.indicators.slice(0, 3).map(indicator => indicator.text).join(', ') || 'no major indicators';

  if (/why|flag|indicator|reason/.test(text)) {
    return `${result.riskLevel} because FraudSense found ${topIndicators}. ${result.aiExplanation}`;
  }
  if (/safe|visit|open|click/.test(text)) {
    return result.riskLevel === 'Safe'
      ? `This scan is low risk with a ${result.riskScore}/100 score. Still verify the page before entering sensitive data.`
      : `I would not treat this as safe. The score is ${result.riskScore}/100 and the recommendation is: ${result.recommendation}`;
  }
  if (/next|do|fix|report|recommend/.test(text)) {
    return result.recommendation;
  }
  return `Summary: ${result.domain} scored ${result.riskScore}/100 with ${result.phishingProbability}% phishing probability. Main signals: ${topIndicators}.`;
}

const Scanner = () => {
  const [scanMode, setScanMode] = useState('single');
  const [url, setUrl] = useState('');
  const [batchText, setBatchText] = useState('paypal-login.xyz\nhttps://google.com');
  const [scanning, setScanning] = useState(false);
  const [currentStage, setCurrentStage] = useState(0);
  const [result, setResult] = useState(null);
  const [batchResults, setBatchResults] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [error, setError] = useState('');
  const [history, setHistory] = useState(() => getLocalHistory());
  const stageRef = useRef(null);

  const batchUrls = useMemo(() => parseBatchUrls(batchText), [batchText]);
  const activePalette = riskPalette[result?.riskLevel] || riskPalette.Safe;
  const ActiveRiskIcon = activePalette.icon;

  useEffect(() => {
    if (stageRef.current) stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [currentStage]);

  const runStageAnimation = () => {
    setCurrentStage(1);
    return setInterval(() => {
      setCurrentStage(stage => Math.min(stage + 1, scanStages.length));
    }, 650);
  };

  const rememberResults = (results) => {
    let nextHistory = history;
    results.forEach(item => {
      nextHistory = saveScanToLocalHistory(item);
    });
    setHistory(nextHistory);
  };

  const handleScan = async () => {
    const urls = scanMode === 'single' ? [url.trim()] : batchUrls;
    if (urls.length === 0 || scanning) return;

    setScanning(true);
    setError('');
    setResult(null);
    setBatchResults([]);
    setShowDetails(false);
    setChatHistory([]);
    const timer = runStageAnimation();

    try {
      const results = scanMode === 'single' ? [await scanUrl(urls[0])] : await batchScanUrls(urls);
      rememberResults(results);
      setBatchResults(results);
      setResult(results[0]);
      setCurrentStage(scanStages.length);
    } catch (scanError) {
      setError(`${scanError.message}. Make sure the FastAPI backend is running on http://localhost:8000.`);
    } finally {
      clearInterval(timer);
      setScanning(false);
    }
  };

  const handleChatSend = () => {
    if (!chatMsg.trim() || !result) return;
    const userMessage = chatMsg;
    setChatHistory(items => [...items, { role: 'user', text: userMessage }]);
    setTimeout(() => {
      setChatHistory(items => [...items, { role: 'assistant', text: assistantReply(userMessage, result) }]);
    }, 250);
    setChatMsg('');
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', width: '100%' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>URL Scanner</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Analyze suspicious links with heuristics, ML scoring, threat intelligence signals, and content checks.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-panel"
        style={{ padding: '2rem', marginBottom: '2rem' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)', padding: '0.25rem', border: '1px solid var(--border-light)' }}>
            {[
              { id: 'single', label: 'Single URL', icon: Search },
              { id: 'batch', label: 'Batch Scan', icon: Layers }
            ].map(mode => (
              <button
                key={mode.id}
                className="btn-ghost"
                onClick={() => setScanMode(mode.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  padding: '0.45rem 0.9rem', fontSize: '0.82rem',
                  background: scanMode === mode.id ? 'rgba(99,102,241,0.15)' : 'transparent',
                  color: scanMode === mode.id ? 'var(--accent-indigo)' : 'var(--text-secondary)',
                  borderRadius: '8px'
                }}
              >
                <mode.icon size={15} />
                {mode.label}
              </button>
            ))}
          </div>
          {history.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-tertiary)', fontSize: '0.82rem' }}>
              <History size={15} />
              {history.length} local scans saved
            </div>
          )}
        </div>

        {scanMode === 'single' ? (
          <div className="scanner-input-row" style={{ display: 'flex', gap: '0.75rem', alignItems: 'stretch' }}>
            <input
              className="input-cyber"
              placeholder="Enter URL to scan (for example, https://example.com)"
              value={url}
              onChange={event => setUrl(event.target.value)}
              onKeyDown={event => event.key === 'Enter' && handleScan()}
              disabled={scanning}
              style={{ height: 52 }}
            />
            <motion.button
              className="btn-primary"
              onClick={handleScan}
              disabled={scanning || !url.trim()}
              whileTap={{ scale: 0.97 }}
              style={{ padding: '0 2rem', minHeight: 52, opacity: scanning || !url.trim() ? 0.6 : 1 }}
            >
              {scanning ? <ScanLine size={18} className="animate-spin-slow" /> : <Search size={18} />}
              {scanning ? 'Scanning...' : 'Scan URL'}
            </motion.button>
          </div>
        ) : (
          <div>
            <textarea
              className="input-cyber"
              value={batchText}
              onChange={event => setBatchText(event.target.value)}
              disabled={scanning}
              rows={5}
              style={{ resize: 'vertical', marginBottom: '0.9rem', lineHeight: 1.6 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--text-tertiary)', fontSize: '0.82rem' }}>{batchUrls.length}/25 URLs ready</span>
              <motion.button
                className="btn-primary"
                onClick={handleScan}
                disabled={scanning || batchUrls.length === 0}
                whileTap={{ scale: 0.97 }}
                style={{ opacity: scanning || batchUrls.length === 0 ? 0.6 : 1 }}
              >
                {scanning ? <ScanLine size={18} className="animate-spin-slow" /> : <Layers size={18} />}
                {scanning ? 'Scanning...' : 'Scan Batch'}
              </motion.button>
            </div>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem', borderColor: 'rgba(239,68,68,0.25)' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', color: '#ef4444' }}>
              <ServerCrash size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: '0.9rem' }}>{error}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
                <Search size={28} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--accent-indigo)' }} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}><span className="text-gradient-primary">Analyzing Threat Signals</span></h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{scanMode === 'single' ? url : `${batchUrls.length} URLs`}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 560, margin: '0 auto' }}>
              {scanStages.map((stage, index) => {
                const Icon = stage.icon;
                const isActive = index === currentStage - 1;
                const isDone = index < currentStage - 1;
                return (
                  <div
                    key={stage.label} ref={isActive ? stageRef : null}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '0.75rem 1rem', borderRadius: '10px',
                      background: isDone ? 'rgba(16,185,129,0.08)' : isActive ? 'rgba(99,102,241,0.1)' : 'transparent',
                      border: isActive ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent'
                    }}
                  >
                    <div style={{ width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isDone ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.03)' }}>
                      {isDone ? <CheckCircle size={16} color="#10b981" /> : <Icon size={16} color={isActive ? 'var(--accent-indigo)' : 'var(--text-tertiary)'} />}
                    </div>
                    <span style={{ flex: 1, fontSize: '0.9rem', color: isDone ? 'var(--safe)' : isActive ? 'var(--text-primary)' : 'var(--text-tertiary)' }}>{stage.label}</span>
                    {isActive && <div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid var(--accent-indigo)', borderTopColor: 'transparent', animation: 'spin-slow 0.8s linear infinite' }} />}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {batchResults.length > 1 && (
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Layers size={18} color="var(--accent-cyan)" />
            Batch Results
          </h3>
          <div className="batch-results-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.75rem' }}>
            {batchResults.map(item => {
              const palette = riskPalette[item.riskLevel] || riskPalette.Safe;
              return (
                <button
                  key={item.scanId}
                  className="glass-card"
                  onClick={() => setResult(item)}
                  style={{ textAlign: 'left', padding: '1rem', cursor: 'pointer', borderColor: result?.scanId === item.scanId ? `${palette.color}80` : undefined }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', marginBottom: '0.45rem' }}>
                    <span style={{ color: palette.color, fontWeight: 700 }}>{item.riskScore}%</span>
                    <span style={{ fontSize: '0.72rem', color: palette.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.riskLevel}</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.domain}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>{item.indicators.length} indicators</div>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="scan-results-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div className="glass-panel" style={{ textAlign: 'center', padding: '2rem', background: `linear-gradient(135deg, ${activePalette.color}12, transparent)`, border: `1px solid ${activePalette.color}35` }}>
                <RiskMeter score={result.riskScore} />
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 1rem', borderRadius: 100, background: `${activePalette.color}18`, color: activePalette.color, fontSize: '0.85rem', fontWeight: 700 }}>
                    <ActiveRiskIcon size={14} />
                    {activePalette.label}
                  </div>
                </div>
                <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem', wordBreak: 'break-all' }}>{result.normalizedUrl}</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <MetricCard label="Phishing Probability" value={`${result.phishingProbability}%`} color={activePalette.color} />
                <MetricCard label="Trust Score">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: 90, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${result.trustScore}%` }} transition={{ duration: 0.8 }} style={{ height: '100%', borderRadius: 3, background: result.trustScore > 70 ? '#10b981' : result.trustScore > 35 ? '#f59e0b' : '#ef4444' }} />
                    </div>
                    <span style={{ fontWeight: 700 }}>{result.trustScore}%</span>
                  </div>
                </MetricCard>
                <MetricCard label="Domain" value={result.domain} />
                <MetricCard label="HTTPS">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: result.technicalDetails.is_https ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                    {result.technicalDetails.is_https ? <CheckCircle size={14} /> : <XCircle size={14} />}
                    {result.technicalDetails.is_https ? 'Enabled' : 'Missing'}
                  </div>
                </MetricCard>
                <MetricCard label="Categories" value={result.categories.length ? result.categories.join(', ') : 'General Heuristics'} />
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Shield size={18} color="var(--accent-indigo)" />
                AI Explanation
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{result.aiExplanation}</p>
              <p style={{ color: activePalette.color, fontSize: '0.95rem', fontWeight: 600, marginTop: '0.75rem' }}>{result.recommendation}</p>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={18} color={activePalette.color} />
                  Threat Indicators
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>{result.indicators.length} found</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {result.indicators.length
                  ? result.indicators.map((indicator, index) => <IndicatorCard key={`${indicator.text}-${index}`} indicator={indicator} index={index} />)
                  : <div style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>No major indicators detected.</div>}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <Shield size={18} color="#f59e0b" />
                Security Recommendations
              </h3>
              <div className="recs-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {recommendationsFor(result).map((rec, index) => (
                  <div key={index} className="glass-card" style={{ padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <rec.icon size={18} color={rec.color} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <div>
                      <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: rec.color, fontWeight: 600, marginBottom: '0.2rem' }}>{rec.severity}</div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{rec.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <Clock size={18} color="var(--accent-cyan)" />
                Detection Timeline
              </h3>
              <div style={{ position: 'relative', paddingLeft: '2rem' }}>
                <div style={{ position: 'absolute', left: '0.5rem', top: 0, bottom: 0, width: 1, background: 'var(--border-light)' }} />
                {result.timeline.map((item, index) => {
                  const color = item.type === 'danger' ? '#ef4444' : item.type === 'warning' ? '#f59e0b' : 'var(--accent-indigo)';
                  return (
                    <div key={`${item.time}-${index}`} style={{ display: 'flex', gap: '1rem', padding: '0.4rem 0', position: 'relative' }}>
                      <div style={{ position: 'absolute', left: '-1.6rem', top: '0.7rem', width: 8, height: 8, borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}40` }} />
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', minWidth: 40 }}>{item.time}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{item.event}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              <button className="btn-secondary" onClick={() => downloadScanReport(result)}>
                <Download size={16} /> Export Report
              </button>
              <button className="btn-secondary" onClick={() => setShowChat(!showChat)}>
                <MessageCircle size={16} /> Ask AI Assistant
              </button>
              <button className="btn-secondary" onClick={() => setShowDetails(!showDetails)}>
                <Eye size={16} /> {showDetails ? 'Hide' : 'Show'} Technical Details
              </button>
            </div>

            <AnimatePresence>
              {showDetails && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="glass-panel" style={{ marginBottom: '1.5rem', overflow: 'hidden' }}>
                  <div style={{ padding: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>Technical Scan Details</h3>
                    <pre style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', lineHeight: 1.8, overflowX: 'auto', background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
{JSON.stringify({
  scan_id: result.scanId,
  url: result.normalizedUrl,
  domain: result.domain,
  risk_score: result.riskScore,
  risk_level: result.riskLevel,
  phishing_probability: result.phishingProbability,
  trust_score: result.trustScore,
  component_scores: result.componentScores,
  categories: result.categories,
  technical_details: result.technicalDetails
}, null, 2)}
                    </pre>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showChat && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="glass-panel" style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MessageCircle size={16} color="var(--accent-cyan)" />
                    FraudSense AI Assistant
                  </h3>
                  <div style={{ maxHeight: 300, overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {chatHistory.length === 0 && (
                      <div style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>
                        Ask about this scan result.
                      </div>
                    )}
                    {chatHistory.map((msg, index) => (
                      <div key={index} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%', padding: '0.75rem 1rem', borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px', background: msg.role === 'user' ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                        {msg.text}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      className="input-cyber"
                      placeholder="Ask about this scan..."
                      value={chatMsg}
                      onChange={event => setChatMsg(event.target.value)}
                      onKeyDown={event => event.key === 'Enter' && handleChatSend()}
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
