from pydantic import BaseModel, Field
from typing import Dict, List

class ScanRequest(BaseModel):
    url: str = Field(..., min_length=3, max_length=2048)

class BatchScanRequest(BaseModel):
    urls: List[str] = Field(..., min_length=1, max_length=25)

class ComponentScores(BaseModel):
    rules: int
    ml: int
    threat_intel: int
    content: int

class TimelineEvent(BaseModel):
    time: str
    event: str
    type: str

class TechnicalDetails(BaseModel):
    domain: str
    normalized_url: str
    is_https: bool
    url_length: int
    domain_length: int
    entropy: float
    ml_confidence: float
    scanned_at: str

class ScanResponse(BaseModel):
    scan_id: str
    url: str
    normalized_url: str
    domain: str
    risk_score: int
    risk_level: str  # Safe, Suspicious, Dangerous
    phishing_probability: int
    trust_score: int
    indicators: List[str]
    categories: List[str]
    component_scores: ComponentScores
    timeline: List[TimelineEvent]
    technical_details: TechnicalDetails
    ai_explanation: str
    recommendation: str

class ScanHistoryItem(BaseModel):
    scan_id: str
    url: str
    domain: str
    risk_score: int
    risk_level: str
    scanned_at: str
    indicators_count: int

class IndicatorCount(BaseModel):
    name: str
    count: int

class AnalyticsResponse(BaseModel):
    total_scans: int
    safe: int
    suspicious: int
    dangerous: int
    average_risk: float
    risk_distribution: Dict[str, int]
    category_breakdown: Dict[str, int]
    top_indicators: List[IndicatorCount]
    recent: List[ScanHistoryItem]

class URLFeatures(BaseModel):
    url: str
    domain: str
    is_https: bool
    url_length: int
    domain_length: int
    num_dots: int
    num_slashes: int
    num_special_chars: int
    num_hyphens: int
    has_at_symbol: bool
    is_ip: bool
    is_shortened: bool
    suspicious_tld: bool
    keyword_count: int
    entropy: float
    subdomain_count: int = 0
    path_length: int = 0
    query_length: int = 0
    has_punycode: bool = False
    has_suspicious_subdomain: bool = False
    has_multiple_subdomains: bool = False
    has_encoded_chars: bool = False
