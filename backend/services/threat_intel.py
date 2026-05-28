from typing import Tuple

KNOWN_BAD_TERMS = {
    'test-phishing',
    'malicious',
    'credential-harvest',
    'phish-kit',
    'steal-login',
}

ABUSE_PRONE_HOSTING_MARKERS = {
    'ngrok',
    'cloudflare-ipfs',
    'pages.dev',
    'workers.dev',
    'duckdns',
    'serveo',
    'ddns',
}

def check_threat_intelligence(url: str, domain: str) -> Tuple[int, list[str]]:
    score = 0
    indicators = []
    normalized_url = url.lower()
    normalized_domain = domain.lower()
    
    if any(term in normalized_url for term in KNOWN_BAD_TERMS):
        score += 50
        indicators.append("Blacklisted by simulated threat intelligence")

    if any(marker in normalized_url or marker in normalized_domain for marker in ABUSE_PRONE_HOSTING_MARKERS):
        score += 20
        indicators.append("Ephemeral hosting pattern often used in phishing")

    if normalized_domain.endswith(('.zip', '.mov')):
        score += 15
        indicators.append("File-extension TLD can mislead users")
        
    return min(100, score), indicators
