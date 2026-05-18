import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, TrendingUp, TrendingDown, BarChart3, PieChart,
  Globe, Shield, AlertTriangle, CheckCircle
} from 'lucide-react';
import {
  BarChart, Bar, PieChart as RePieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend
} from 'recharts';

const weeklyData = [
  { day: 'Mon', threats: 45, safe: 120, scans: 165 },
  { day: 'Tue', threats: 52, safe: 135, scans: 187 },
  { day: 'Wed', threats: 38, safe: 148, scans: 186 },
  { day: 'Thu', threats: 63, safe: 112, scans: 175 },
  { day: 'Fri', threats: 48, safe: 155, scans: 203 },
  { day: 'Sat', threats: 29, safe: 98, scans: 127 },
  { day: 'Sun', threats: 31, safe: 89, scans: 120 }
];

const categoryData = [
  { name: 'Phishing', value: 42, color: '#ef4444' },
  { name: 'Malware', value: 18, color: '#f59e0b' },
  { name: 'Social Engineering', value: 15, color: '#8b5cf6' },
  { name: 'Brand Impersonation', value: 13, color: '#3b82f6' },
  { name: 'Scam Pages', value: 12, color: '#06b6d4' }
];

const timelineData = [
  { week: 'W1', threats: 120, safe: 340 },
  { week: 'W2', threats: 95, safe: 380 },
  { week: 'W3', threats: 145, safe: 360 },
  { week: 'W4', threats: 110, safe: 410 },
  { week: 'W5', threats: 85, safe: 440 },
  { week: 'W6', threats: 130, safe: 390 }
];

const topScams = [
  { name: 'PayPal Phishing', count: 128, trend: '+12%' },
  { name: 'Fake Bank Login', count: 96, trend: '+8%' },
  { name: 'Netflix Scam', count: 74, trend: '-3%' },
  { name: 'FedEx Delivery', count: 61, trend: '+15%' },
  { name: 'IRS Tax Scam', count: 52, trend: '-5%' }
];

const geoData = [
  { country: 'US', threats: 245, safe: 890, color: '#ef4444' },
  { country: 'RU', threats: 189, safe: 45, color: '#ef4444' },
  { country: 'CN', threats: 156, safe: 67, color: '#f59e0b' },
  { country: 'DE', threats: 89, safe: 234, color: '#f59e0b' },
  { country: 'BR', threats: 78, safe: 156, color: '#10b981' },
  { country: 'IN', threats: 67, safe: 345, color: '#10b981' },
  { country: 'NG', threats: 92, safe: 23, color: '#ef4444' },
  { country: 'UK', threats: 56, safe: 298, color: '#3b82f6' }
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card" style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>
        <div style={{ fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-primary)' }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontSize: '0.8rem' }}>
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const StatCard = ({ icon: Icon, label, value, trend, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="glass-card"
    style={{ padding: '1.5rem' }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <Icon size={20} color={color} />
      </div>
      {trend && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.2rem',
          color: trend.startsWith('+') ? '#ef4444' : '#10b981',
          fontSize: '0.8rem', fontWeight: 600
        }}>
          {trend.startsWith('+') ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {trend}
        </div>
      )}
    </div>
    <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-heading)', marginBottom: '0.2rem' }}>{value}</div>
    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{label}</div>
  </motion.div>
);

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('week');

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>Threat Analytics</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Real-time security intelligence and threat monitoring dashboard.
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)', padding: '0.25rem', border: '1px solid var(--border-light)' }}
        >
          {['week', 'month', 'year'].map(r => (
            <button
              key={r}
              className="btn-ghost"
              onClick={() => setTimeRange(r)}
              style={{
                padding: '0.4rem 1rem', fontSize: '0.8rem', textTransform: 'capitalize',
                background: timeRange === r ? 'rgba(99,102,241,0.15)' : 'transparent',
                color: timeRange === r ? 'var(--accent-indigo)' : 'var(--text-secondary)',
                fontWeight: timeRange === r ? 600 : 400,
                borderRadius: '8px'
              }}
            >
              {r}
            </button>
          ))}
        </motion.div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard icon={Shield} label="Total Scans" value="12,847" trend="+8.3%" color="#6366f1" delay={0} />
        <StatCard icon={AlertTriangle} label="Threats Detected" value="3,291" trend="+12.5%" color="#ef4444" delay={0.05} />
        <StatCard icon={CheckCircle} label="Safe URLs" value="9,556" trend="+5.2%" color="#10b981" delay={0.1} />
        <StatCard icon={Activity} label="Detection Rate" value="99.2%" trend="+0.4%" color="#06b6d4" delay={0.15} />
      </div>

      <div className="analytics-charts-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-panel"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BarChart3 size={18} color="var(--accent-indigo)" />
              Threat Trends
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timelineData}>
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
              <XAxis dataKey="week" stroke="var(--text-tertiary)" fontSize={12} />
              <YAxis stroke="var(--text-tertiary)" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="threats" stroke="#ef4444" fill="url(#threatGrad)" strokeWidth={2} name="Threats" />
              <Area type="monotone" dataKey="safe" stroke="#10b981" fill="url(#safeGrad)" strokeWidth={2} name="Safe" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="glass-panel"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PieChart size={18} color="var(--accent-purple)" />
              Categories
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <RePieChart>
              <Pie
                data={categoryData}
                cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                paddingAngle={4} dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '0.8rem' }}
                formatter={(value) => <span style={{ color: 'var(--text-secondary)' }}>{value}</span>}
              />
            </RePieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <div className="analytics-bottom-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-panel"
        >
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <BarChart3 size={18} color="#f59e0b" />
            Top Scam Types
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {topScams.map((scam, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ width: 20, fontSize: '0.8rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{scam.name}</span>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>{scam.count}</span>
                      <span style={{
                        fontSize: '0.75rem', fontWeight: 600,
                        color: scam.trend.startsWith('+') ? '#ef4444' : '#10b981'
                      }}>{scam.trend}</span>
                    </div>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }} animate={{ width: `${(scam.count / 128) * 100}%` }}
                      transition={{ duration: 1, delay: 0.4 + i * 0.1, ease: 'easeOut' }}
                      style={{
                        height: '100%', borderRadius: 3,
                        background: `linear-gradient(90deg, ${scam.trend.startsWith('+') ? '#ef4444' : '#10b981'}, ${scam.trend.startsWith('+') ? '#f97316' : '#34d399'})`
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass-panel"
        >
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Globe size={18} color="var(--accent-cyan)" />
            Geographic Threat Distribution
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {geoData.map((g, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ width: 28, fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{g.country}</span>
                <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.03)', overflow: 'hidden', position: 'relative' }}>
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${(g.threats / Math.max(...geoData.map(x => x.threats))) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.5 + i * 0.05, ease: 'easeOut' }}
                    style={{ height: '100%', borderRadius: 4, background: g.threats > 100 ? '#ef4444' : g.threats > 70 ? '#f59e0b' : '#10b981', opacity: 0.8 }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', minWidth: 80, justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '0.8rem', color: '#ef4444', fontWeight: 500 }}>{g.threats}</span>
                  <span style={{ fontSize: '0.8rem', color: '#10b981' }}>{g.safe}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="glass-panel"
      >
        <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Activity size={18} color="var(--accent-indigo)" />
          Daily Scan Activity
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <XAxis dataKey="day" stroke="var(--text-tertiary)" fontSize={12} />
            <YAxis stroke="var(--text-tertiary)" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="scans" fill="#6366f1" radius={[4, 4, 0, 0]} name="Total Scans" opacity={0.7} />
            <Bar dataKey="threats" fill="#ef4444" radius={[4, 4, 0, 0]} name="Threats" opacity={0.9} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};

export default Analytics;
