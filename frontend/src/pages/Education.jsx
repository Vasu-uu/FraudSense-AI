import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, AlertTriangle, Shield,
  ChevronRight,
  Banknote, Mail, Smartphone, Briefcase, Bitcoin, AlertCircle,
  ArrowRight, Sparkles
} from 'lucide-react';

const scamTypes = [
  {
    id: 'banking', icon: Banknote, title: 'Fake Banking Scams',
    color: '#ef4444',
    desc: 'Fraudsters impersonate banks via email/SMS to steal credentials.',
    example: {
      subject: 'URGENT: Your Account Has Been Compromised',
      from: 'security@bankofamerica-secure.xyz',
      body: 'Dear valued customer,\n\nWe detected unusual activity on your account. Click below to verify your identity immediately or your account will be suspended.\n\nVerify Account → http://bankofamerica-secure.xyz/login\n\nThis is an automated security message.',
      redFlags: ['URGENT', 'verify your identity immediately', 'account will be suspended', 'bankofamerica-secure.xyz']
    }
  },
  {
    id: 'otp', icon: Smartphone, title: 'OTP Fraud',
    color: '#f59e0b',
    desc: 'Scammers trick you into sharing OTP codes for account takeover.',
    example: {
      subject: 'Google Verification Code',
      from: 'no-reply@google.security-alerts.com',
      body: 'Your Google recovery code is: 482916\n\nIf you did not request this, please call us immediately: +1-800-555-0199\n\nDo NOT share this code with anyone.\n\n- Google Security Team',
      redFlags: ['call us immediately', 'unsolicited OTP', 'fake support number']
    }
  },
  {
    id: 'phishing', icon: Mail, title: 'Phishing Emails',
    color: '#8b5cf6',
    desc: 'Emails designed to trick you into clicking malicious links.',
    example: {
      subject: '🎉 Congratulations! You\'ve Won $1,000,000!',
      from: 'prize@lottery-winner-notification.net',
      body: 'DEAR LUCKY WINNER!\n\nWe are pleased to inform you that you have won $1,000,000 in our international lottery! To claim your prize, you must pay a small processing fee of $250.\n\nClaim Now → http://claim-your-prize-now.xyz\n\nHurry! This offer expires in 24 hours!',
      redFlags: ['unexpected lottery win', 'pay a fee to claim', 'expires in 24 hours', 'misspellings and all caps']
    }
  },
  {
    id: 'job', icon: Briefcase, title: 'Fake Job Scams',
    color: '#3b82f6',
    desc: 'Fake job offers that ask for personal info or upfront payments.',
    example: {
      subject: 'Job Offer: Remote Data Entry - $5,000/week',
      from: 'hr@careers-remote-jobs.net',
      body: 'Congratulations!\n\nYou have been selected for a remote data entry position. Salary: $5,000/week.\n\nTo start, we need:\n- Copy of your passport\n- Bank account details for payroll\n- $50 processing fee for background check\n\nStart Now → http://apply-now-remote-jobs.xyz',
      redFlags: ['unrealistic salary', 'request for passport copy', 'processing fee for job', 'bank account details']
    }
  },
  {
    id: 'crypto', icon: Bitcoin, title: 'Crypto Scams',
    color: '#06b6d4',
    desc: 'Fake investment platforms promising guaranteed returns.',
    example: {
      subject: 'URGENT: Double Your Bitcoin in 24 Hours!',
      from: 'support@crypto-wealth-generator.io',
      body: 'LIMITED TIME OFFER!\n\nUse our revolutionary AI trading bot to double your Bitcoin investment in just 24 hours!\n\nMinimum investment: 0.1 BTC\nGuaranteed returns: 100% profit\n\nOver 10,000 investors already rich!\n\nInvest Now → http://crypto-wealth-generator.io\n\n*Results not guaranteed',
      redFlags: ['guaranteed returns', 'double your investment', 'limited time offer', 'crypto-wealth-generator.io']
    }
  }
];

const PhraseHighlighter = ({ text, redFlags }) => {
  const parts = [];
  let key = 0;

  const allFlags = redFlags.flatMap(f => {
    const idx = text.toLowerCase().indexOf(f.toLowerCase());
    return idx >= 0 ? [{ text: f, index: idx }] : [];
  });
  allFlags.sort((a, b) => a.index - b.index);

  let lastIdx = 0;
  allFlags.forEach((flag, i) => {
    const actualIdx = text.toLowerCase().indexOf(flag.text.toLowerCase(), lastIdx);
    if (actualIdx >= 0) {
      if (actualIdx > lastIdx) {
        parts.push(<span key={key++}>{text.slice(lastIdx, actualIdx)}</span>);
      }
      parts.push(
        <span key={key++} style={{
          background: 'rgba(239,68,68,0.15)', color: '#ef4444',
          padding: '0.1rem 0.2rem', borderRadius: 4, fontWeight: 600
        }}>
          {text.slice(actualIdx, actualIdx + flag.text.length)}
        </span>
      );
      lastIdx = actualIdx + flag.text.length;
    }
  });
  if (lastIdx < text.length) {
    parts.push(<span key={key++}>{text.slice(lastIdx)}</span>);
  }

  return <>{parts}</>;
};

const ScamCard = ({ scam, index, active, onToggle }) => {
  const Icon = scam.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="glass-card"
      style={{
        padding: 0, overflow: 'hidden', cursor: 'pointer',
        border: active ? `1px solid ${scam.color}40` : 'var(--border-light)'
      }}
      onClick={() => onToggle(active ? null : scam.id)}
    >
      <div style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `${scam.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Icon size={22} color={scam.color} />
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{scam.title}</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{scam.desc}</p>
        </div>
        <motion.div animate={{ rotate: active ? 90 : 0 }}>
          <ChevronRight size={18} color="var(--text-tertiary)" />
        </motion.div>
      </div>
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}
            style={{ overflow: 'hidden', borderTop: '1px solid var(--border-light)' }}
          >
            <div style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <AlertCircle size={16} color="#ef4444" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ef4444' }}>Suspicious Email Example</span>
                </div>
                <div className="glass-card" style={{
                  padding: '1rem', background: 'rgba(0,0,0,0.3)',
                  fontFamily: 'var(--font-mono)', fontSize: '0.8rem', lineHeight: 1.8
                }}>
                  <div style={{ marginBottom: '0.5rem', color: 'var(--text-tertiary)' }}>
                    <strong style={{ color: 'var(--text-secondary)' }}>From:</strong> {scam.example.from}
                  </div>
                  <div style={{ marginBottom: '0.5rem', color: 'var(--text-tertiary)' }}>
                    <strong style={{ color: 'var(--text-secondary)' }}>Subject:</strong> {scam.example.subject}
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>
                    <PhraseHighlighter text={scam.example.body} redFlags={scam.example.redFlags} />
                  </div>
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Shield size={16} color="#f59e0b" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f59e0b' }}>Manipulation Tactics Used</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {['Urgency', 'Fear', 'Fake Authority', 'Reward Bait'].map((tactic, i) => (
                    <span key={i} style={{
                      padding: '0.3rem 0.75rem', borderRadius: 100, fontSize: '0.8rem',
                      background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)'
                    }}>
                      {tactic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const Education = () => {
  const [activeScam, setActiveScam] = useState(null);
  const [activeTab, setActiveTab] = useState('scams');

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', width: '100%' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>Scam Education</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Learn to recognize phishing, social engineering, and online scams with interactive examples.
        </p>
      </motion.div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[
          { id: 'scams', label: 'Scam Patterns', icon: BookOpen },
          { id: 'quiz', label: 'Quick Quiz', icon: Sparkles }
        ].map(tab => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.6rem 1.2rem', fontSize: '0.85rem',
              background: activeTab === tab.id ? undefined : 'var(--bg-panel)',
              border: activeTab === tab.id ? undefined : '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
              color: activeTab === tab.id ? '#fff' : 'var(--text-secondary)',
              fontWeight: 500
            }}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'scams' ? (
          <motion.div key="scams" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="glass-panel" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <AlertTriangle size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.3rem' }}>Interactive Scam Analysis</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Click on any scam type below to see a real example with highlighted red flags. Red text indicates suspicious phrases and manipulation tactics.
                  </p>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {scamTypes.map((scam, i) => (
                <ScamCard key={scam.id} scam={scam} index={i} active={activeScam === scam.id} onToggle={setActiveScam} />
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
              <Sparkles size={48} style={{ color: 'var(--accent-indigo)', marginBottom: '1rem', opacity: 0.5 }} />
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Security Awareness Quiz</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem', maxWidth: 400, margin: '0 auto 1.5rem' }}>
                Test your ability to spot phishing attempts with our interactive quiz. Coming soon!
              </p>
              <button className="btn-secondary" disabled>
                Start Quiz <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Education;
