from backend.models.schemas import URLFeatures

MAJOR_BRANDS = [
    'google', 'paypal', 'amazon', 'microsoft', 'facebook', 'instagram',
    'apple', 'netflix', 'chase', 'bankofamerica', 'wellsfargo', 'coinbase',
    'whatsapp', 'dropbox', 'docusign', 'adobe', 'github'
]

def levenshtein_distance(left: str, right: str) -> int:
    if left == right:
        return 0
    if not left:
        return len(right)
    if not right:
        return len(left)

    previous_row = list(range(len(right) + 1))
    for i, left_char in enumerate(left, 1):
        current_row = [i]
        for j, right_char in enumerate(right, 1):
            insertions = previous_row[j] + 1
            deletions = current_row[j - 1] + 1
            substitutions = previous_row[j - 1] + (left_char != right_char)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row
    return previous_row[-1]

def registered_label(domain: str) -> str:
    return domain.split('.')[0].lower().replace('-', '')

def check_brand_impersonation(domain: str) -> bool:
    label = registered_label(domain)
    for brand in MAJOR_BRANDS:
        if label == brand:
            continue
        if brand in label:
            return True
        if len(brand) > 4 and levenshtein_distance(brand, label) in [1, 2]:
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
        score += 15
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

    if features.has_multiple_subdomains:
        score += 15
        indicators.append("Excessive subdomain nesting")

    if features.has_suspicious_subdomain:
        score += 15
        indicators.append("Suspicious keyword hidden in subdomain")

    if features.has_punycode:
        score += 20
        indicators.append("Lookalike/homograph domain encoding detected")

    if features.has_encoded_chars:
        score += 10
        indicators.append("Encoded characters in URL path")

    if features.query_length > 120:
        score += 10
        indicators.append("Very long query string")

    if features.path_length > 120:
        score += 10
        indicators.append("Very long URL path")

    if features.num_hyphens >= 4:
        score += 10
        indicators.append("Excessive hyphen usage in URL")

    return min(100, score), indicators
