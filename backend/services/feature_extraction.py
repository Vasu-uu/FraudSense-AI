import re
import math
import tldextract
import whois
from urllib.parse import urlparse
from datetime import datetime
from backend.models.schemas import URLFeatures

SUSPICIOUS_TLDS = {'.xyz', '.tk', '.top', '.gq', '.cf', '.ml', '.ga', '.cc'}
SHORTENERS = {'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'adf.ly'}
PHISHING_KEYWORDS = {'login', 'secure', 'verify', 'update', 'account', 'banking', 'payment', 
                     'urgent', 'reset', 'confirm', 'password', 'wallet'}

def shannon_entropy(data: str) -> float:
    if not data:
        return 0
    entropy = 0
    for x in set(data):
        p_x = float(data.count(x)) / len(data)
        entropy += - p_x * math.log(p_x, 2)
    return entropy

def extract_features(url: str) -> URLFeatures:
    if not url.startswith('http'):
        url = 'http://' + url
        
    parsed = urlparse(url)
    ext = tldextract.extract(url)
    
    domain = f"{ext.domain}.{ext.suffix}"
    
    is_ip = bool(re.match(r'^\d{1,3}(\.\d{1,3}){3}$', ext.domain))
    
    # Calculate features
    is_https = parsed.scheme == 'https'
    url_length = len(url)
    domain_length = len(domain)
    num_dots = url.count('.')
    num_slashes = url.count('/')
    num_special_chars = len(re.findall(r'[^a-zA-Z0-9]', url))
    num_hyphens = url.count('-')
    has_at_symbol = '@' in url
    is_shortened = domain in SHORTENERS
    suspicious_tld = f".{ext.suffix}" in SUSPICIOUS_TLDS
    
    keyword_count = sum(1 for kw in PHISHING_KEYWORDS if kw in url.lower())
    entropy = shannon_entropy(url)
    
    return URLFeatures(
        url=url,
        domain=domain,
        is_https=is_https,
        url_length=url_length,
        domain_length=domain_length,
        num_dots=num_dots,
        num_slashes=num_slashes,
        num_special_chars=num_special_chars,
        num_hyphens=num_hyphens,
        has_at_symbol=has_at_symbol,
        is_ip=is_ip,
        is_shortened=is_shortened,
        suspicious_tld=suspicious_tld,
        keyword_count=keyword_count,
        entropy=entropy
    )
