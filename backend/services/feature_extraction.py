import math
import re
from urllib.parse import urlparse
from backend.models.schemas import URLFeatures

SUSPICIOUS_TLDS = {'.xyz', '.tk', '.top', '.gq', '.cf', '.ml', '.ga', '.cc'}
COMMON_SECOND_LEVEL_SUFFIXES = {
    'co.uk', 'org.uk', 'ac.uk', 'com.au', 'co.in', 'com.br',
    'com.cn', 'co.jp', 'co.nz', 'com.sg', 'co.za', 'com.mx', 'com.tr'
}
SHORTENERS = {
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd',
    'buff.ly', 'adf.ly', 'cutt.ly', 'rebrand.ly', 'tiny.cc', 'lnkd.in'
}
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

def normalize_url(url: str) -> str:
    normalized = url.strip()
    if normalized.startswith('//'):
        normalized = f"http:{normalized}"
    if not re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*://', normalized):
        normalized = f"http://{normalized}"
    return normalized

def split_host(host: str) -> tuple[str, str, str]:
    if not host:
        return '', '', ''
    if re.match(r'^\d{1,3}(\.\d{1,3}){3}$', host):
        return host, '', ''

    labels = [label for label in host.strip('.').split('.') if label]
    if len(labels) < 2:
        return host, labels[0] if labels else '', ''

    two_part_suffix = '.'.join(labels[-2:])
    if len(labels) >= 3 and two_part_suffix in COMMON_SECOND_LEVEL_SUFFIXES:
        return '.'.join(labels[-3:]), labels[-3], '.'.join(labels[:-3])

    return '.'.join(labels[-2:]), labels[-2], '.'.join(labels[:-2])

def extract_features(url: str) -> URLFeatures:
    url = normalize_url(url)
        
    parsed = urlparse(url)
    host = (parsed.hostname or '').lower()
    domain, domain_label, subdomain = split_host(host)
    
    is_ip = bool(re.match(r'^\d{1,3}(\.\d{1,3}){3}$', host))
    subdomain_parts = [part for part in subdomain.split('.') if part]
    subdomain_text = subdomain.lower()
    suffix = domain.removeprefix(f"{domain_label}.") if domain_label else ''
    
    is_https = parsed.scheme == 'https'
    url_length = len(url)
    domain_length = len(domain)
    num_dots = url.count('.')
    num_slashes = url.count('/')
    num_special_chars = len(re.findall(r'[^a-zA-Z0-9]', url))
    num_hyphens = url.count('-')
    has_at_symbol = '@' in url
    is_shortened = domain in SHORTENERS
    suspicious_tld = f".{suffix.split('.')[-1]}" in SUSPICIOUS_TLDS if suffix else False
    keyword_count = sum(1 for kw in PHISHING_KEYWORDS if kw in url.lower())
    entropy = shannon_entropy(url)
    path_length = len(parsed.path)
    query_length = len(parsed.query)
    has_punycode = 'xn--' in host
    has_suspicious_subdomain = any(keyword in subdomain_text for keyword in PHISHING_KEYWORDS)
    has_multiple_subdomains = len(subdomain_parts) >= 3
    has_encoded_chars = bool(re.search(r'%[0-9a-fA-F]{2}', url))
    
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
        entropy=entropy,
        subdomain_count=len(subdomain_parts),
        path_length=path_length,
        query_length=query_length,
        has_punycode=has_punycode,
        has_suspicious_subdomain=has_suspicious_subdomain,
        has_multiple_subdomains=has_multiple_subdomains,
        has_encoded_chars=has_encoded_chars,
    )
