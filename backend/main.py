from datetime import datetime, timezone
from typing import List
from uuid import uuid4

from fastapi import FastAPI, Query
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from backend.models.schemas import (
    AnalyticsResponse,
    BatchScanRequest,
    ComponentScores,
    ScanHistoryItem,
    ScanRequest,
    ScanResponse,
    TechnicalDetails,
    TimelineEvent,
)
from backend.services.feature_extraction import extract_features
from backend.services.rule_engine import evaluate_rules
from backend.services.ml_classifier import classifier
from backend.services.threat_intel import check_threat_intelligence
from backend.services.content_analyzer import analyze_website_content
from backend.services.explainer import generate_explanation
from backend.services.scan_store import get_recent_scans, store_scan, summarize_scans

app = FastAPI(title="FraudSense AI", description="Phishing and Malicious Link Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def categorize_indicators(indicators: List[str]) -> List[str]:
    categories = []
    mapping = [
        ('Brand Impersonation', ['brand', 'lookalike', 'homograph']),
        ('Credential Harvesting', ['password', 'form', 'credential', '@ symbol']),
        ('Known Threat Intelligence', ['blacklisted', 'threat intelligence', 'hosting pattern']),
        ('Transport Security', ['https', 'ssl', 'certificate']),
        ('URL Structure', ['tld', 'url', 'subdomain', 'hyphen', 'path', 'query', 'encoded']),
        ('Suspicious Content', ['javascript', 'hidden', 'redirect', 'pressure']),
    ]

    indicator_text = ' '.join(indicators).lower()
    for category, needles in mapping:
        if any(needle in indicator_text for needle in needles):
            categories.append(category)
    return categories or ['General Heuristics']

def build_timeline(component_scores: ComponentScores, indicators_count: int) -> List[TimelineEvent]:
    return [
        TimelineEvent(time="0.0s", event="URL normalized and lexical features extracted", type="info"),
        TimelineEvent(time="0.2s", event=f"Rule engine score: {component_scores.rules}/100", type="warning" if component_scores.rules >= 40 else "info"),
        TimelineEvent(time="0.4s", event=f"ML phishing probability: {component_scores.ml}%", type="danger" if component_scores.ml >= 70 else "info"),
        TimelineEvent(time="0.6s", event=f"Threat intelligence score: {component_scores.threat_intel}/100", type="danger" if component_scores.threat_intel >= 40 else "info"),
        TimelineEvent(time="0.8s", event=f"Content analysis score: {component_scores.content}/100", type="warning" if component_scores.content >= 30 else "info"),
        TimelineEvent(time="1.0s", event=f"{indicators_count} unique indicators consolidated", type="info"),
    ]

def risk_level_for(score: int) -> str:
    if score < 30:
        return "Safe"
    if score < 70:
        return "Suspicious"
    return "Dangerous"

def analyze_url(url: str, persist: bool = True) -> ScanResponse:
    features = extract_features(url)
    rule_score, rule_indicators = evaluate_rules(features)
    phishing_prob, ml_confidence = classifier.predict(features)
    ti_score, ti_indicators = check_threat_intelligence(features.url, features.domain)
    content_score, content_indicators = analyze_website_content(features.url)

    all_indicators = rule_indicators + ti_indicators + content_indicators
    all_indicators = list(dict.fromkeys(all_indicators))

    weighted_score = (rule_score * 0.35) + (phishing_prob * 0.35) + (ti_score * 0.15) + (content_score * 0.15)
    final_score = int(min(100, max(weighted_score, rule_score, phishing_prob, ti_score, content_score)))
    risk_level = risk_level_for(final_score)
    ai_explanation, recommendation = generate_explanation(risk_level, all_indicators, phishing_prob)

    component_scores = ComponentScores(
        rules=rule_score,
        ml=phishing_prob,
        threat_intel=ti_score,
        content=content_score,
    )
    scanned_at = datetime.now(timezone.utc).isoformat()
    response = ScanResponse(
        scan_id=uuid4().hex[:12],
        url=url.strip(),
        normalized_url=features.url,
        domain=features.domain,
        risk_score=final_score,
        risk_level=risk_level,
        phishing_probability=phishing_prob,
        trust_score=max(0, 100 - final_score),
        indicators=all_indicators,
        categories=categorize_indicators(all_indicators),
        component_scores=component_scores,
        timeline=build_timeline(component_scores, len(all_indicators)),
        technical_details=TechnicalDetails(
            domain=features.domain,
            normalized_url=features.url,
            is_https=features.is_https,
            url_length=features.url_length,
            domain_length=features.domain_length,
            entropy=round(features.entropy, 3),
            ml_confidence=round(ml_confidence, 3),
            scanned_at=scanned_at,
        ),
        ai_explanation=ai_explanation,
        recommendation=recommendation
    )

    if persist:
        store_scan(response)
    return response

@app.get("/", include_in_schema=False)
async def root():
    return RedirectResponse(url="/docs")

@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "service": "FraudSense AI",
        "model_loaded": classifier.model is not None,
        "history_capacity": 100,
    }

@app.post("/api/scan", response_model=ScanResponse)
async def scan_url(request: ScanRequest):
    return analyze_url(request.url)

@app.post("/api/batch-scan", response_model=List[ScanResponse])
async def batch_scan(request: BatchScanRequest):
    return [analyze_url(url) for url in request.urls]

@app.get("/api/history", response_model=List[ScanHistoryItem])
async def scan_history(limit: int = Query(20, ge=1, le=100)):
    return get_recent_scans(limit)

@app.get("/api/analytics", response_model=AnalyticsResponse)
async def analytics():
    return summarize_scans()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
