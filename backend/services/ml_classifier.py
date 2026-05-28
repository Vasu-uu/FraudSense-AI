import os
import joblib
import pandas as pd
from backend.models.schemas import URLFeatures

MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'model.pkl')
FEATURE_COLUMNS = [
    'url_length',
    'domain_length',
    'is_https',
    'num_dots',
    'num_slashes',
    'num_special_chars',
    'num_hyphens',
    'has_at_symbol',
    'is_ip',
    'is_shortened',
    'suspicious_tld',
    'keyword_count',
    'entropy',
]

class MLClassifier:
    def __init__(self):
        self.model = None
        self.load_model()

    def load_model(self):
        if os.path.exists(MODEL_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
            except Exception as exc:
                print(f"Warning: Model could not be loaded: {exc}. Using heuristic fallback.")
                self.model = None
        else:
            print(f"Warning: Model not found at {MODEL_PATH}. Using heuristic fallback.")

    def heuristic_predict(self, features: URLFeatures) -> tuple[int, float]:
        score = 0
        if not features.is_https:
            score += 12
        if features.suspicious_tld:
            score += 18
        if features.keyword_count:
            score += min(24, features.keyword_count * 8)
        if features.is_shortened:
            score += 12
        if features.is_ip:
            score += 20
        if features.has_at_symbol:
            score += 18
        if features.url_length > 90:
            score += 12
        if features.entropy > 4.5:
            score += 8
        if features.has_punycode:
            score += 18
        if features.has_suspicious_subdomain:
            score += 12
        if features.has_encoded_chars:
            score += 8

        probability = min(95, score)
        confidence = 0.55 + (min(probability, 90) / 200)
        return probability, round(confidence, 2)

    def predict(self, features: URLFeatures) -> tuple[int, float]:
        if not self.model:
            return self.heuristic_predict(features)
            
        feature_dict = {
            'url_length': [features.url_length],
            'domain_length': [features.domain_length],
            'is_https': [int(features.is_https)],
            'num_dots': [features.num_dots],
            'num_slashes': [features.num_slashes],
            'num_special_chars': [features.num_special_chars],
            'num_hyphens': [features.num_hyphens],
            'has_at_symbol': [int(features.has_at_symbol)],
            'is_ip': [int(features.is_ip)],
            'is_shortened': [int(features.is_shortened)],
            'suspicious_tld': [int(features.suspicious_tld)],
            'keyword_count': [features.keyword_count],
            'entropy': [features.entropy]
        }
        df = pd.DataFrame(feature_dict, columns=FEATURE_COLUMNS)
        
        try:
            probabilities = self.model.predict_proba(df)[0]
        except Exception as exc:
            print(f"Warning: Model prediction failed: {exc}. Using heuristic fallback.")
            return self.heuristic_predict(features)
        
        proba = probabilities[1]
        phishing_probability = int(proba * 100)
        confidence_score = float(max(probabilities))
        
        return phishing_probability, confidence_score

classifier = MLClassifier()
