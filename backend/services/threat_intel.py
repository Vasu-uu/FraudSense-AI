import random
from typing import Tuple

def check_threat_intelligence(url: str, domain: str) -> Tuple[int, list[str]]:
    # Mocking Threat Intelligence APIs for demo/hackathon purposes
    # In a real scenario, this would make requests to VirusTotal, Google Safe Browsing, etc.
    
    score = 0
    indicators = []
    
    # Simulate API hits based on some simple rules to make it look realistic
    if 'test-phishing' in url.lower() or 'malicious' in url.lower():
        score += 50
        indicators.append("Blacklisted by Threat Intelligence (VirusTotal)")
    elif 'ngrok' in url.lower() or 'cloudflare-ipfs' in url.lower():
        score += 20
        indicators.append("Flagged by PhishTank API as suspicious")
        
    return score, indicators
