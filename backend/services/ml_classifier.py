import os
import joblib
import pandas as pd
from backend.models.schemas import URLFeatures

MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'model.pkl')

class MLClassifier:
    def __init__(self):
        self.model = None
        self.load_model()

    def load_model(self):
        if os.path.exists(MODEL_PATH):
            self.model = joblib.load(MODEL_PATH)
        else:
            print(f"Warning: Model not found at {MODEL_PATH}. Prediction will return default values.")

    def predict(self, features: URLFeatures) -> tuple[int, float]:
        if not self.model:
            return 0, 0.0
            
        # Convert features to dictionary and then DataFrame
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
        df = pd.DataFrame(feature_dict)
        
        # Predict probability of class 1 (phishing)
        proba = self.model.predict_proba(df)[0][1]
        
        # Calculate a percentage
        phishing_probability = int(proba * 100)
        confidence_score = float(max(self.model.predict_proba(df)[0]))
        
        return phishing_probability, confidence_score

classifier = MLClassifier()
