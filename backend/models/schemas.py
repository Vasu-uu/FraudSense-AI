from pydantic import BaseModel, HttpUrl
from typing import List, Optional

class ScanRequest(BaseModel):
    url: str

class ScanResponse(BaseModel):
    url: str
    risk_score: int
    risk_level: str  # Safe, Suspicious, Dangerous
    phishing_probability: int
    indicators: List[str]
    ai_explanation: str
    recommendation: str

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
    # Add more as needed
