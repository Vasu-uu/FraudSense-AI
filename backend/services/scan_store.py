from collections import Counter, deque
from typing import List

from backend.models.schemas import AnalyticsResponse, IndicatorCount, ScanHistoryItem, ScanResponse

MAX_HISTORY = 100
_history = deque(maxlen=MAX_HISTORY)

def store_scan(scan: ScanResponse) -> None:
    _history.appendleft(scan)

def get_recent_scans(limit: int = 20) -> List[ScanHistoryItem]:
    return [
        ScanHistoryItem(
            scan_id=scan.scan_id,
            url=scan.url,
            domain=scan.domain,
            risk_score=scan.risk_score,
            risk_level=scan.risk_level,
            scanned_at=scan.technical_details.scanned_at,
            indicators_count=len(scan.indicators),
        )
        for scan in list(_history)[:limit]
    ]

def summarize_scans() -> AnalyticsResponse:
    scans = list(_history)
    total = len(scans)
    risk_distribution = {'Safe': 0, 'Suspicious': 0, 'Dangerous': 0}
    indicator_counter = Counter()
    category_counter = Counter()

    for scan in scans:
        risk_distribution[scan.risk_level] = risk_distribution.get(scan.risk_level, 0) + 1
        indicator_counter.update(scan.indicators)
        category_counter.update(scan.categories)

    average_risk = round(sum(scan.risk_score for scan in scans) / total, 1) if total else 0.0
    top_indicators = [
        IndicatorCount(name=name, count=count)
        for name, count in indicator_counter.most_common(8)
    ]

    return AnalyticsResponse(
        total_scans=total,
        safe=risk_distribution.get('Safe', 0),
        suspicious=risk_distribution.get('Suspicious', 0),
        dangerous=risk_distribution.get('Dangerous', 0),
        average_risk=average_risk,
        risk_distribution=risk_distribution,
        category_breakdown=dict(category_counter),
        top_indicators=top_indicators,
        recent=get_recent_scans(10),
    )
