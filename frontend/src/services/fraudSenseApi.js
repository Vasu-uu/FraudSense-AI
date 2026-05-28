const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const HISTORY_KEY = 'fraudsense:scan-history';

const severityPatterns = [
  { severity: 'high', pattern: /blacklisted|brand|homograph|password|external domain|ip address|@ symbol|obfuscated/i },
  { severity: 'medium', pattern: /suspicious|hidden|shortening|subdomain|redirect|tld|encoded|long/i }
];

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = await response.json();
      message = Array.isArray(payload.detail)
        ? payload.detail.map(item => item.msg).join(', ')
        : payload.detail || message;
    } catch {
      // Keep the generic HTTP message.
    }
    throw new Error(message);
  }

  return response.json();
}

function severityFor(text) {
  const match = severityPatterns.find(item => item.pattern.test(text));
  return match ? match.severity : 'low';
}

function timelineTypeFor(score) {
  if (score >= 70) return 'danger';
  if (score >= 35) return 'warning';
  return 'info';
}

export function normalizeScanResult(data) {
  const riskScore = data.risk_score ?? data.riskScore ?? 0;
  const riskLevel = data.risk_level ?? data.riskLevel ?? 'Safe';
  const phishingProbabilityRaw = data.phishing_probability ?? data.phishingProbability ?? 0;
  const phishingProbability = phishingProbabilityRaw <= 1
    ? Math.round(phishingProbabilityRaw * 100)
    : Math.round(phishingProbabilityRaw);
  const indicators = Array.isArray(data.indicators) ? data.indicators : [];
  const componentScores = data.component_scores ?? data.componentScores ?? {
    rules: 0,
    ml: phishingProbability,
    threat_intel: 0,
    content: 0
  };

  return {
    scanId: data.scan_id ?? data.scanId ?? crypto.randomUUID(),
    url: data.url,
    normalizedUrl: data.normalized_url ?? data.normalizedUrl ?? data.url,
    domain: data.domain ?? 'unknown',
    riskScore,
    riskLevel,
    phishingProbability,
    trustScore: data.trust_score ?? Math.max(0, 100 - riskScore),
    indicators: indicators.map(text => ({
      type: text.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
      severity: severityFor(text),
      text
    })),
    categories: data.categories ?? [],
    componentScores,
    timeline: (data.timeline?.length ? data.timeline : [
      { time: '0.0s', event: 'URL submitted for analysis', type: 'info' },
      { time: '0.3s', event: `Risk score calculated: ${riskScore}/100`, type: timelineTypeFor(riskScore) },
      { time: '0.6s', event: `${indicators.length} indicators consolidated`, type: 'info' }
    ]).map(item => ({
      time: item.time,
      event: item.event,
      type: item.type || 'info'
    })),
    aiExplanation: data.ai_explanation ?? data.aiExplanation ?? '',
    recommendation: data.recommendation ?? '',
    technicalDetails: data.technical_details ?? data.technicalDetails ?? {},
    scannedAt: data.technical_details?.scanned_at ?? data.scannedAt ?? new Date().toISOString()
  };
}

export async function scanUrl(url) {
  const data = await request('/api/scan', {
    method: 'POST',
    body: JSON.stringify({ url })
  });
  return normalizeScanResult(data);
}

export async function batchScanUrls(urls) {
  const data = await request('/api/batch-scan', {
    method: 'POST',
    body: JSON.stringify({ urls })
  });
  return data.map(normalizeScanResult);
}

export async function fetchAnalytics() {
  return request('/api/analytics');
}

export async function fetchHealth() {
  return request('/api/health');
}

export function getLocalHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveScanToLocalHistory(scan) {
  const history = getLocalHistory()
    .filter(item => item.scanId !== scan.scanId && item.normalizedUrl !== scan.normalizedUrl);
  const next = [scan, ...history].slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent('fraudsense-history-updated', { detail: next }));
  return next;
}

export function buildLocalAnalytics() {
  const history = getLocalHistory();
  const riskDistribution = { Safe: 0, Suspicious: 0, Dangerous: 0 };
  const categoryBreakdown = {};
  const indicatorCounts = {};

  history.forEach(scan => {
    riskDistribution[scan.riskLevel] = (riskDistribution[scan.riskLevel] || 0) + 1;
    scan.categories?.forEach(category => {
      categoryBreakdown[category] = (categoryBreakdown[category] || 0) + 1;
    });
    scan.indicators?.forEach(indicator => {
      indicatorCounts[indicator.text] = (indicatorCounts[indicator.text] || 0) + 1;
    });
  });

  const topIndicators = Object.entries(indicatorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  const total = history.length;
  const averageRisk = total
    ? history.reduce((sum, scan) => sum + scan.riskScore, 0) / total
    : 0;

  return {
    total_scans: total,
    safe: riskDistribution.Safe || 0,
    suspicious: riskDistribution.Suspicious || 0,
    dangerous: riskDistribution.Dangerous || 0,
    average_risk: Number(averageRisk.toFixed(1)),
    risk_distribution: riskDistribution,
    category_breakdown: categoryBreakdown,
    top_indicators: topIndicators,
    recent: history.slice(0, 10).map(scan => ({
      scan_id: scan.scanId,
      url: scan.url,
      domain: scan.domain,
      risk_score: scan.riskScore,
      risk_level: scan.riskLevel,
      scanned_at: scan.scannedAt,
      indicators_count: scan.indicators?.length || 0
    }))
  };
}

export { API_BASE_URL };
