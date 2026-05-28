import requests
from bs4 import BeautifulSoup
from typing import Optional, Tuple
from urllib.parse import urljoin, urlparse
import ipaddress

MAX_CONTENT_BYTES = 200_000

def _is_private_host(host: Optional[str]) -> bool:
    if not host:
        return True
    lowered = host.lower()
    if lowered in {'localhost', '0.0.0.0'} or lowered.endswith('.local'):
        return True
    try:
        ip = ipaddress.ip_address(lowered)
    except ValueError:
        return False
    return ip.is_private or ip.is_loopback or ip.is_reserved or ip.is_link_local

def _read_limited_response(response: requests.Response) -> str:
    chunks = []
    total = 0
    for chunk in response.iter_content(chunk_size=8192):
        if not chunk:
            continue
        remaining = MAX_CONTENT_BYTES - total
        chunks.append(chunk[:remaining])
        total += len(chunk[:remaining])
        if total >= MAX_CONTENT_BYTES:
            break

    content = b''.join(chunks)
    encoding = response.encoding or 'utf-8'
    return content.decode(encoding, errors='ignore')

def analyze_website_content(url: str) -> Tuple[int, list[str]]:
    score = 0
    indicators = []
    
    if not url.startswith('http'):
        url = 'http://' + url

    parsed_url = urlparse(url)
    if _is_private_host(parsed_url.hostname):
        return 0, ["Content fetch skipped for private or local address"]
        
    try:
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
        response = requests.get(url, headers=headers, timeout=(2, 4), stream=True, allow_redirects=True)
        
        if response.status_code == 200:
            content_type = response.headers.get('content-type', '').lower()
            if 'text/html' not in content_type and content_type:
                return 0, ["Fetched content is not an HTML page"]

            html_content = _read_limited_response(response)
            soup = BeautifulSoup(html_content, 'html.parser')

            if len(response.history) >= 3:
                score += 10
                indicators.append("Multiple redirect hops before final page")
            
            password_inputs = soup.find_all('input', type='password')
            if password_inputs:
                score += 15
                indicators.append("Password field found on page")
                
            hidden_inputs = soup.find_all('input', type='hidden')
            if len(hidden_inputs) > 5:
                score += 10
                indicators.append("Unusually high number of hidden input fields")

            for form in soup.find_all('form'):
                action = form.get('action')
                if not action:
                    continue
                action_url = urljoin(url, action)
                action_host = urlparse(action_url).hostname
                if action_host and parsed_url.hostname and action_host.lower() != parsed_url.hostname.lower():
                    score += 20
                    indicators.append("Form submits data to a different domain")
                    break

            if soup.find('meta', attrs={'http-equiv': lambda value: value and value.lower() == 'refresh'}):
                score += 10
                indicators.append("Meta refresh redirect detected")

            scripts = soup.find_all('script')
            for script in scripts:
                if script.string and ('eval(' in script.string or 'unescape(' in script.string):
                    score += 20
                    indicators.append("Suspicious obfuscated JavaScript detected")
                    break

            page_text = soup.get_text(" ", strip=True).lower()
            pressure_terms = ['urgent', 'suspended', 'verify now', 'limited time', 'account locked']
            if sum(1 for term in pressure_terms if term in page_text) >= 2:
                score += 10
                indicators.append("High-pressure language found in page content")
                    
    except requests.exceptions.RequestException:
        indicators.append("Could not fetch website content for analysis")
        
    return min(100, score), indicators
