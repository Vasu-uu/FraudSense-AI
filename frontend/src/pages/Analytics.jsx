import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, TrendingUp, TrendingDown, BarChart3, PieChart,
  Globe, Shield, AlertTriangle, CheckCircle, RefreshCw, Database
} from 'lucide-react';
import {
  BarChart, Bar, PieChart as RePieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend
} from 'recharts';
import { buildLocalAnalytics, fetchAnalytics } from '../services/fraudSenseApi';

const demoWeeklyData = [
  { day: 'Mon', threats: 45, safe: 120, scans: 165 },
  { day: 'Tue', threats: 52, safe: 135, scans: 187 },
  { day: 'Wed', threats: 38, safe: 148, scans: 186 },
  { day: 'Thu', threats: 63, safe: 112, scans: 175 },
  { day: 'Fri', threats: 48, safe: 155, scans: 203 },
  { day: 'Sat', threats: 29, safe: 98, scans: 127 },
  { day: 'Sun', threats: 31, safe: 89, scans: 120 }
];

const fallbackCategories = [
  { name: 'Phishing', value: 42, color: '#ef4444' },
  { name: 'Credential Harvesting', value: 18, color: '#f59e0b' },
  { name: 'URL Structure', value: 15, color: '#8b5cf6' },
  { name: 'Brand Impersonation', value: 13, color: '#3b82f6' },
  { name: 'Suspicious Content', value: 12, color: '#06b6d4' }
];

const colors = ['#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#ec4899'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card" style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>
      <div style={{ fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-primary)' }}>{label}</div>
      {payload.map((item, index) => (
        <div key={index} style={{ color: item.color, fontSize: '0.8rem' }}>
          {item.name}: {item.value}
        </div>
      ))}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, trend, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="glass-card"
    style={{ padding: '1.5rem' }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={20} color={color} />
      </div>
      {trend && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: trend.startsWith('+') ? '#ef4444' : '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>
          {trend.startsWith('+') ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {trend}
        </div>
      )}
    </div>
    <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-heading)', marginBottom: '0.2rem' }}>{value}</div>
    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{label}</div>
  </motion.div>
);

function categoriesFromAnalytics(analytics) {
  const entries = Object.entries(analytics.category_breakdown || {});
  if (!entries.length) return fallbackCategories;
  return entries.map(([name, value], index) => ({ name, value, color: colors[index % colors.length] }));
}

function dailyDataFromAnalytics(analytics) {
  const recent = analytics.recent || [];
  if (!recent.length) return demoWeeklyData;

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const buckets = {};
  recent.forEach(item => {
    const date = new Date(item.scanned_at);
    const day = days[date.getDay()];
    if (!buckets[day]) buckets[day] = { day, threats: 0, safe: 0, scans: 0 };
    buckets[day].scans += 1;
    if (item.risk_level === 'Safe') buckets[day].safe += 1;
    else buckets[day].threats += 1;
  });

  return days.map(day => buckets[day]).filter(Boolean);
}

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('week');
  const [analytics, setAnalytics] = useState(() => buildLocalAnalytics());
  const [source, setSource] = useState('Local browser history');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const apiAnalytics = await fetchAnalytics();
      const localAnalytics = buildLocalAnalytics();
      if (apiAnalytics.total_scans > 0 || localAnalytics.total_scans === 0) {
        setAnalytics(apiAnalytics);
        setSource('Backend API session');
      } else {
        setAnalytics(localAnalytics);
        setSource('Local browser history');
      }
    } catch (loadError) {
      setAnalytics(buildLocalAnalytics());
      setSource('Local browser history');
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchAnalytics()
      .then(apiAnalytics => {
        if (cancelled) return;
        const localAnalytics = buildLocalAnalytics();
        if (apiAnalytics.total_scans > 0 || localAnalytics.total_scans === 0) {
          setAnalytics(apiAnalytics);
          setSource('Backend API session');
        } else {
          setAnalytics(localAnalytics);
          setSource('Local browser history');
        }
      })
      .catch(loadError => {
        if (cancelled) return;
        setAnalytics(buildLocalAnalytics());
        setSource('Local browser history');
        setError(loadError.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categoryData = useMemo(() => categoriesFromAnalytics(analytics), [analytics]);
  const weeklyData = useMemo(() => dailyDataFromAnalytics(analytics), [analytics]);
  const riskDistribution = analytics.risk_distribution || { Safe: 0, Suspicious: 0, Dangerous: 0 };
  const threatTotal = (riskDistribution.Suspicious || 0) + (riskDistribution.Dangerous || 0);
  const detectionRate = analytics.total_scans
    ? `${Math.round((threatTotal / analytics.total_scans) * 100)}%`
    : '0%';

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>Threat Analytics</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Live intelligence from scan history, risk categories, and recent verdicts.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.6rem', color: 'var(--text-tertiary)', fontSize: '0.82rem' }}>
            <Database size={14} />
            {source}
            {error && <span style={{ color: '#f59e0b' }}>({error})</span>}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)', padding: '0.25rem', border: '1px solid var(--border-light)' }}>
            {['week', 'month', 'year'].map(range => (
              <button
                key={range}
                className="btn-ghost"
                onClick={() => setTimeRange(range)}
                style={{
                  padding: '0.4rem 1rem', fontSize: '0.8rem', textTransform: 'capitalize',
                  background: timeRange === range ? 'rgba(99,102,241,0.15)' : 'transparent',
                  color: timeRange === range ? 'var(--accent-indigo)' : 'var(--text-secondary)',
                  fontWeight: timeRange === range ? 600 : 400,
                  borderRadius: '8px'
                }}
              >
                {range}
              </button>
            ))}
          </div>
          <button className="btn-secondary" onClick={loadAnalytics} disabled={loading} style={{ padding: '0.55rem 1rem', fontSize: '0.85rem' }}>
            <RefreshCw size={15} className={loading ? 'animate-spin-slow' : ''} />
            Refresh
          </button>
        </motion.div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard icon={Shield} label="Total Scans" value={analytics.total_scans.toLocaleString()} trend="+live" color="#6366f1" delay={0} />
        <StatCard icon={AlertTriangle} label="Threats Detected" value={threatTotal.toLocaleString()} trend={threatTotal ? '+review' : '-clear'} color="#ef4444" delay={0.05} />
        <StatCard icon={CheckCircle} label="Safe URLs" value={(analytics.safe || 0).toLocaleString()} trend="+verified" color="#10b981" delay={0.1} />
        <StatCard icon={Activity} label="Threat Rate" value={detectionRate} trend="+dynamic" color="#06b6d4" delay={0.15} />
      </div>

      <div className="analytics-charts-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <BarChart3 size={18} color="var(--accent-indigo)" />
            Scan Activity
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="safeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="day" stroke="var(--text-tertiary)" fontSize={12} />
              <YAxis stroke="var(--text-tertiary)" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="threats" stroke="#ef4444" fill="url(#threatGrad)" strokeWidth={2} name="Threats" />
              <Area type="monotone" dataKey="safe" stroke="#10b981" fill="url(#safeGrad)" strokeWidth={2} name="Safe" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <PieChart size={18} color="var(--accent-purple)" />
            Categories
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <RePieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                {categoryData.map((entry, index) => <Cell key={entry.name} fill={entry.color || colors[index % colors.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.8rem' }} formatter={(value) => <span style={{ color: 'var(--text-secondary)' }}>{value}</span>} />
            </RePieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <div className="analytics-bottom-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <BarChart3 size={18} color="#f59e0b" />
            Top Indicators
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(analytics.top_indicators || []).length ? analytics.top_indicators.map((indicator, index) => (
              <div key={indicator.name} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ width: 20, fontSize: '0.8rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>{index + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', gap: '1rem' }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>{indicator.name}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>{indicator.count}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, indicator.count * 25)}%` }} transition={{ duration: 0.8, delay: index * 0.05 }} style={{ height: '100%', borderRadius: 3, background: '#f59e0b' }} />
                  </div>
                </div>
              </div>
            )) : <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>Run a scan to populate indicator rankings.</p>}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Globe size={18} color="var(--accent-cyan)" />
            Risk Distribution
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={[
              { level: 'Safe', count: riskDistribution.Safe || 0, fill: '#10b981' },
              { level: 'Suspicious', count: riskDistribution.Suspicious || 0, fill: '#f59e0b' },
              { level: 'Dangerous', count: riskDistribution.Dangerous || 0, fill: '#ef4444' }
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="level" stroke="var(--text-tertiary)" fontSize={12} />
              <YAxis allowDecimals={false} stroke="var(--text-tertiary)" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Scans" radius={[4, 4, 0, 0]}>
                {['#10b981', '#f59e0b', '#ef4444'].map(color => <Cell key={color} fill={color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Activity size={18} color="var(--accent-indigo)" />
          Recent Scan Intelligence
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {(analytics.recent || []).length ? analytics.recent.map(item => (
            <div key={item.scan_id} className="recent-scan-row" style={{ display: 'grid', gridTemplateColumns: '1fr 120px 90px 90px', gap: '1rem', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item.domain}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{new Date(item.scanned_at).toLocaleString()}</div>
              </div>
              <span style={{ color: item.risk_level === 'Dangerous' ? '#ef4444' : item.risk_level === 'Suspicious' ? '#f59e0b' : '#10b981', fontWeight: 700 }}>{item.risk_level}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{item.risk_score}/100</span>
              <span style={{ color: 'var(--text-tertiary)' }}>{item.indicators_count} signals</span>
            </div>
          )) : <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>No scans yet. Start with the URL scanner to build live analytics.</p>}
        </div>
      </motion.div>
    </div>
  );
};

export default Analytics;
