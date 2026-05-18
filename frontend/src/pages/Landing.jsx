import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Shield, Zap, Globe, Lock, Brain,
  CheckCircle, ChevronRight, Star, Quote,
  ArrowRight, ChevronDown, Activity, FileText, Radar
} from 'lucide-react';

const features = [
  { icon: Zap, title: 'AI-Powered Detection', desc: 'Advanced machine learning detects phishing URLs with 99.2% accuracy in real-time.', gradient: 'from-indigo-500 to-purple-500' },
  { icon: Brain, title: 'Deep Content Analysis', desc: 'Scans page content, forms, scripts, and SSL configuration for threat indicators.', gradient: 'from-cyan-500 to-blue-500' },
  { icon: Radar, title: 'Real-Time Monitoring', desc: 'Continuous threat intelligence feeds with live blacklist and reputation checks.', gradient: 'from-purple-500 to-pink-500' },
  { icon: Globe, title: 'Global Threat Intel', desc: 'Aggregates data from 50+ threat sources worldwide for comprehensive coverage.', gradient: 'from-emerald-500 to-cyan-500' },
  { icon: FileText, title: 'Detailed Reports', desc: 'Export professional PDF reports with scan evidence and security recommendations.', gradient: 'from-orange-500 to-red-500' },
  { icon: Lock, title: 'Privacy First', desc: 'Your scans are encrypted end-to-end. No logs, no tracking, complete anonymity.', gradient: 'from-blue-500 to-indigo-500' }
];
const steps = [
  { step: '01', title: 'Enter URL', desc: 'Paste any URL into the scanner. Our system instantly begins analyzing the link structure.' },
  { step: '02', title: 'AI Analysis', desc: 'Our ensemble of ML models examines the URL, page content, SSL, and domain reputation in parallel.' },
  { step: '03', title: 'Threat Evaluation', desc: 'Cross-references against 50+ threat intelligence feeds. Heuristic rules flag suspicious patterns.' },
  { step: '04', title: 'Get Results', desc: 'Receive a detailed risk score, threat indicators, and actionable security recommendations.' }
];
const testimonials = [
  { name: 'Sarah Chen', role: 'CISO, TechCorp', avatar: 'SC', quote: 'FraudSense detected a spear-phishing campaign our enterprise tools missed. Absolutely invaluable.', rating: 5 },
  { name: 'Marcus Rivera', role: 'Security Engineer', avatar: 'MR', quote: 'The AI explanations are incredible. It doesn\'t just flag threats—it teaches you why.', rating: 5 },
  { name: 'Priya Sharma', role: 'Analyst, CyberSafe Inc', avatar: 'PS', quote: 'We reduced successful phishing by 94% in 3 months. The real-time scanner is a game changer.', rating: 5 }
];
const faqs = [
  { q: 'How does FraudSense AI detect phishing?', a: 'FraudSense uses a multi-layer detection engine combining ML models, heuristic analysis, threat intelligence feeds, and content inspection to identify phishing attempts with 99.2% accuracy.' },
  { q: 'Is my data private when I scan?', a: 'Absolutely. All scans are encrypted in transit. We do not log scanned URLs or store page content. Your privacy is our priority.' },
  { q: 'Can I use it for my business?', a: 'Yes! FraudSense Enterprise offers team dashboards, API access, custom rule engines, and SIEM integration for organizations of all sizes.' },
  { q: 'What types of scams can it detect?', a: 'Our system detects phishing URLs, email scams, fake websites, credential harvesting pages, malware distribution sites, and social engineering attempts.' },
  { q: 'How accurate is the detection?', a: 'Our ensemble model achieves 99.2% accuracy with <0.5% false positive rate, validated against 500K+ known phishing and legitimate URLs.' }
];

const FloatingMetric = ({ icon: Icon, label, value, delay, color, style: customStyle }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.6 }}
    className="glass-card"
    style={{
      position: 'absolute', padding: '0.75rem 1rem', display: 'flex',
      alignItems: 'center', gap: '0.6rem', minWidth: 160,
      ...customStyle
    }}
  >
    <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={16} color={color} />
    </div>
    <div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
    </div>
  </motion.div>
);

const CyberGlobe = () => (
  <div style={{ position: 'relative', width: 'min(380px, 80vw)', height: 'min(380px, 80vw)', margin: '0 auto' }} className="cyber-globe">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1px solid rgba(99, 102, 241, 0.2)' }}
    >
      {[0, 45, 90, 135].map(angle => (
        <div key={angle} style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          border: '1px solid rgba(99, 102, 241, 0.08)',
          transform: `rotate(${angle}deg)`,
          clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'
        }} />
      ))}
    </motion.div>
    <motion.div
      animate={{ rotate: -360 }}
      transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      style={{ position: 'absolute', inset: '10%', borderRadius: '50%', border: '1px solid rgba(99, 102, 241, 0.15)' }}
    >
      {[0, 60, 120].map(angle => (
        <div key={angle} style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          border: '1px solid rgba(99, 102, 241, 0.06)',
          transform: `rotate(${angle}deg)`, height: '50%', left: '50%', transformOrigin: '0 100%'
        }} />
      ))}
    </motion.div>
    <div style={{ position: 'absolute', inset: '25%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15), transparent 70%)' }} />
    <div style={{ position: 'absolute', inset: '35%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.1), transparent 60%)' }} />
    <motion.div
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      style={{ position: 'absolute', inset: '40%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.2), transparent 50%)', filter: 'blur(10px)' }}
    />
    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 2, textAlign: 'center' }}>
      <Shield size={48} style={{ color: 'var(--accent-indigo)', opacity: 0.8 }} />
    </div>
    <motion.div
      animate={{ opacity: [0, 1, 0], scale: [0.8, 1.2, 0.8] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      style={{ position: 'absolute', inset: '20%', borderRadius: '50%', border: '2px solid rgba(6,182,212,0.3)', filter: 'blur(2px)' }}
    />
    <FloatingMetric icon={Zap} label="Threats Blocked" value="2.4M+" delay={0.3} color="#10b981" style={{ top: '5%', right: '-20%' }} />
    <FloatingMetric icon={Activity} label="Accuracy" value="99.2%" delay={0.6} color="#6366f1" style={{ bottom: '15%', left: '-25%' }} />
    <FloatingMetric icon={Shield} label="Active Users" value="50K+" delay={0.9} color="#06b6d4" style={{ bottom: '5%', right: '-15%' }} />
  </div>
);

const FeatureCard = ({ feature, index }) => {
  const Icon = feature.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -5, scale: 1.02 }}
      className="glass-card"
      style={{ cursor: 'default' }}
    >
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: `linear-gradient(135deg, var(--accent-indigo), var(--accent-purple))`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '1.25rem'
      }}>
        <Icon size={22} color="#fff" />
      </div>
      <h3 style={{ fontSize: '1.2rem', marginBottom: '0.6rem', color: 'var(--text-primary)' }}>{feature.title}</h3>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{feature.desc}</p>
    </motion.div>
  );
};

const StatCard = ({ value, label, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1, duration: 0.5 }}
    style={{ textAlign: 'center', padding: '1.5rem' }}
  >
    <div style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'var(--font-heading)', background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.3rem' }}>
      {value}
    </div>
    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</div>
  </motion.div>
);

const TestimonialCard = ({ t, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.15, duration: 0.5 }}
    className="glass-card"
    style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
  >
    <Quote size={24} style={{ color: 'var(--accent-indigo)', opacity: 0.5 }} />
    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, flex: 1 }}>"{t.quote}"</p>
    <div style={{ display: 'flex', gap: 2 }}>
      {Array.from({ length: t.rating }).map((_, i) => (<Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />))}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-purple))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.8rem', fontWeight: 700, color: '#fff'
      }}>{t.avatar}</div>
      <div>
        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.name}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{t.role}</div>
      </div>
    </div>
  </motion.div>
);

const Landing = () => {
  const navigate = useNavigate();
  const [activeFaq, setActiveFaq] = useState(null);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-dark)', position: 'relative' }}>
      <div className="cyber-bg"><div className="cyber-grid" /></div>

      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(2, 2, 4, 0.8)', backdropFilter: 'var(--glass-blur)', borderBottom: '1px solid var(--border-light)'
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 2rem', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-purple))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={16} color="#fff" />
            </div>
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.03em' }}>FraudSense</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <button className="btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }} onClick={() => navigate('/app')}>
              Launch Scanner <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </nav>

      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6rem 2rem 4rem', overflow: 'hidden' }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} style={{ width: '100%', maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }} className="hero-grid">
          <div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 100, padding: '0.4rem 1rem 0.4rem 0.4rem', marginBottom: '2rem' }}>
                <span style={{ background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-purple))', borderRadius: 100, padding: '0.2rem 0.7rem', fontSize: '0.7rem', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>New</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>AI Model v3.0 — 99.2% accuracy</span>
              </div>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }} style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.1, marginBottom: '1.5rem' }}>
              Enterprise-Grade{' '}
              <span className="text-gradient-primary">Phishing Detection</span>
              {' '}Powered by AI
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '2.5rem', maxWidth: 540 }}>
              Detect, analyze, and neutralize phishing threats in real-time. FraudSense AI uses advanced machine learning to protect you from scams, malicious URLs, and social engineering attacks.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.05rem' }} onClick={() => navigate('/app')}>
                Start Scanning <Shield size={18} />
              </button>
              <button className="btn-secondary" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
                Explore Features <ChevronRight size={16} />
              </button>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.6 }} style={{ display: 'flex', gap: '2rem', marginTop: '3rem', flexWrap: 'wrap' }}>
              {['99.2% Detection Rate', '<0.5% False Positives', '50+ Threat Sources'].map((tag, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
                  <CheckCircle size={14} color="var(--accent-cyan)" />
                  {tag}
                </div>
              ))}
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.8 }} style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <CyberGlobe />
          </motion.div>
        </motion.div>
      </section>

      <section style={{ padding: '4rem 2rem', maxWidth: 1280, margin: '0 auto' }}>
        <div className="stats-grid" style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px',
          background: 'var(--border-light)', borderRadius: 'var(--radius-xl)', overflow: 'hidden',
          border: '1px solid var(--border-light)'
        }}>
          <StatCard value="2.4M+" label="Threats Analyzed" index={0} />
          <StatCard value="99.2%" label="Detection Accuracy" index={1} />
          <StatCard value="50K+" label="Active Users" index={2} />
          <StatCard value="<0.5%" label="False Positive Rate" index={3} />
        </div>
      </section>

      <section id="features" style={{ padding: '6rem 2rem', maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-heading">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            Enterprise Security,{' '}
            <span className="text-gradient-primary">Simplified</span>
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
            Everything you need to detect and prevent phishing attacks in one unified platform.
          </motion.p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {features.map((f, i) => <FeatureCard key={i} feature={f} index={i} />)}
        </div>
      </section>

      <section id="how-it-works" style={{ padding: '6rem 2rem', maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-heading">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            How It <span className="text-gradient-primary">Works</span>
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
            From URL submission to comprehensive threat report in seconds.
          </motion.p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem' }}>
          {steps.map((s, i) => (
            <motion.div
              key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.5 }}
              style={{ position: 'relative', padding: '2rem', textAlign: 'center' }}
            >
              <div style={{
                width: 64, height: 64, borderRadius: 16,
                background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))',
                border: '1px solid rgba(99,102,241,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 700,
                color: 'var(--accent-indigo)'
              }}>{s.step}</div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.6rem' }}>{s.title}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="testimonials" style={{ padding: '6rem 2rem', maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-heading">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            Trusted by{' '}
            <span className="text-gradient-primary">Security Teams</span>
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
            Hear from cybersecurity professionals who use FraudSense daily.
          </motion.p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {testimonials.map((t, i) => <TestimonialCard key={i} t={t} index={i} />)}
        </div>
      </section>

      <section id="faq" style={{ padding: '6rem 2rem', maxWidth: 800, margin: '0 auto' }}>
        <div className="section-heading">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            Frequently Asked{' '}
            <span className="text-gradient-primary">Questions</span>
          </motion.h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {faqs.map((faq, i) => (
            <motion.div
              key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.05 }}
              className="glass-card"
              style={{ padding: 0, cursor: 'pointer', overflow: 'hidden' }}
              onClick={() => setActiveFaq(activeFaq === i ? null : i)}
            >
              <div style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{faq.q}</span>
                <motion.div animate={{ rotate: activeFaq === i ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown size={18} style={{ color: 'var(--text-tertiary)' }} />
                </motion.div>
              </div>
              <AnimatePresence>
                {activeFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{ padding: '0 1.5rem 1.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      <section style={{ padding: '6rem 2rem', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} className="glass-panel"
          style={{ maxWidth: 700, margin: '0 auto', padding: '4rem', background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.05))', border: '1px solid rgba(99,102,241,0.2)' }}
        >
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', marginBottom: '1rem' }}>
            Ready to <span className="text-gradient-primary">Secure</span> Your Digital Life?
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '2rem', maxWidth: 480, margin: '0 auto 2rem' }}>
            Join 50,000+ users who trust FraudSense AI for real-time phishing protection.
          </p>
          <button className="btn-primary" style={{ padding: '1rem 3rem', fontSize: '1.1rem' }} onClick={() => navigate('/app')}>
            Get Started Free <ArrowRight size={18} />
          </button>
        </motion.div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border-light)', padding: '2rem', textAlign: 'center' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={18} style={{ color: 'var(--accent-indigo)' }} />
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1rem' }}>FraudSense AI</span>
          </div>
          <div style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
            &copy; 2026 FraudSense AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
