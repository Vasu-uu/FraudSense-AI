import requests
from bs4 import BeautifulSoup
from typing import Tuple

def analyze_website_content(url: str) -> Tuple[int, list[str]]:
    score = 0
    indicators = []
    
    if not url.startswith('http'):
        url = 'http://' + url
        
    try:
        # Fetch webpage safely with timeout and a small size limit if possible
        # For simplicity, we just use requests.get with timeout
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
        response = requests.get(url, headers=headers, timeout=3)
        
        if response.status_code == 200:
            html_content = response.text
            soup = BeautifulSoup(html_content, 'html.parser')
            
            # Check for fake login forms
            password_inputs = soup.find_all('input', type='password')
            if password_inputs:
                score += 15
                indicators.append("Password field found on page")
                
            # Check for hidden forms
            hidden_inputs = soup.find_all('input', type='hidden')
            if len(hidden_inputs) > 5:
                score += 10
                indicators.append("Unusually high number of hidden input fields")
                
            # Suspicious JS
            scripts = soup.find_all('script')
            for script in scripts:
                if script.string and ('eval(' in script.string or 'unescape(' in script.string):
                    score += 20
                    indicators.append("Suspicious obfuscated JavaScript detected")
                    break
                    
    except requests.exceptions.RequestException:
        # If we can't reach the site, we shouldn't heavily penalize it, but note it
        indicators.append("Could not fetch website content for analysis")
        
    return score, indicators
