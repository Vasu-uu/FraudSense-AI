from backend.models.schemas import URLFeatures
import Levenshtein

MAJOR_BRANDS = ['google', 'paypal', 'amazon', 'microsoft', 'facebook', 'instagram', 'apple', 'netflix', 'chase', 'bankofamerica']

def check_brand_impersonation(domain: str) -> bool:
    # Check if domain looks like a major brand (typosquatting)
    # Simple check for demo purposes
    for brand in MAJOR_BRANDS:
        if brand in domain and brand != domain.split('.')[0]:
            return True
        if Levenshtein.distance(brand, domain.split('.')[0]) in [1, 2]:
            if len(brand) > 4: # avoid short brands matching randomly
                return True
    return False

def evaluate_rules(features: URLFeatures) -> tuple[int, list[str]]:
    score = 0
    indicators = []

    if features.suspicious_tld:
        score += 20
        indicators.append("Suspicious TLD")
        
    if check_brand_impersonation(features.domain):
        score += 25
        indicators.append("Brand impersonation detected")
        
    if features.url_length > 75:
        score += 15
        indicators.append("Unusually long URL")
        
    if features.keyword_count > 0:
        score += 20
        indicators.append(f"Contains {features.keyword_count} suspicious keywords")
        
    if not features.is_https:
        score += 25
        indicators.append("No HTTPS encryption")
        
    if features.is_shortened:
        score += 15
        indicators.append("URL shortening service used")
        
    if features.is_ip:
        score += 30
        indicators.append("IP address used instead of domain name")
        
    if features.has_at_symbol:
        score += 20
        indicators.append("@ symbol present (credential masking)")
        
    if features.entropy > 4.5:
        score += 10
        indicators.append("High URL string entropy (randomized chars)")

    # Cap score at 100
    return min(100, score), indicators
