import os
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import joblib

def create_synthetic_data(n_samples=1000):
    # 0 = Safe, 1 = Phishing
    np.random.seed(42)
    
    # Safe URLs
    safe_samples = int(n_samples / 2)
    safe_data = {
        'url_length': np.random.normal(30, 10, safe_samples).astype(int),
        'domain_length': np.random.normal(10, 4, safe_samples).astype(int),
        'is_https': np.random.choice([1, 1, 1, 0], safe_samples),
        'num_dots': np.random.poisson(2, safe_samples),
        'num_slashes': np.random.poisson(3, safe_samples),
        'num_special_chars': np.random.poisson(1, safe_samples),
        'num_hyphens': np.random.poisson(0.5, safe_samples),
        'has_at_symbol': np.zeros(safe_samples).astype(int),
        'is_ip': np.zeros(safe_samples).astype(int),
        'is_shortened': np.random.choice([0, 0, 0, 1], safe_samples),
        'suspicious_tld': np.zeros(safe_samples).astype(int),
        'keyword_count': np.zeros(safe_samples).astype(int),
        'entropy': np.random.normal(3.5, 0.5, safe_samples),
        'label': np.zeros(safe_samples).astype(int)
    }
    
    # Phishing URLs
    phishing_samples = n_samples - safe_samples
    phishing_data = {
        'url_length': np.random.normal(70, 20, phishing_samples).astype(int),
        'domain_length': np.random.normal(15, 6, phishing_samples).astype(int),
        'is_https': np.random.choice([1, 0, 0, 0], phishing_samples),
        'num_dots': np.random.poisson(4, phishing_samples),
        'num_slashes': np.random.poisson(5, phishing_samples),
        'num_special_chars': np.random.poisson(3, phishing_samples),
        'num_hyphens': np.random.poisson(2, phishing_samples),
        'has_at_symbol': np.random.choice([0, 1], phishing_samples, p=[0.9, 0.1]),
        'is_ip': np.random.choice([0, 1], phishing_samples, p=[0.85, 0.15]),
        'is_shortened': np.random.choice([0, 1], phishing_samples, p=[0.7, 0.3]),
        'suspicious_tld': np.random.choice([0, 1], phishing_samples, p=[0.6, 0.4]),
        'keyword_count': np.random.poisson(1.5, phishing_samples),
        'entropy': np.random.normal(4.5, 0.8, phishing_samples),
        'label': np.ones(phishing_samples).astype(int)
    }
    
    df_safe = pd.DataFrame(safe_data)
    df_phish = pd.DataFrame(phishing_data)
    
    df = pd.concat([df_safe, df_phish], ignore_index=True)
    # Shuffle
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    return df

def train_and_save_model():
    print("Generating synthetic dataset...")
    df = create_synthetic_data(2000)
    
    X = df.drop('label', axis=1)
    y = df['label']
    
    print("Training Random Forest Classifier...")
    model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
    model.fit(X, y)
    
    score = model.score(X, y)
    print(f"Training accuracy: {score:.2f}")
    
    # Save model
    model_path = os.path.join(os.path.dirname(__file__), '..', 'model.pkl')
    joblib.dump(model, model_path)
    print(f"Model saved to {model_path}")

if __name__ == '__main__':
    train_and_save_model()
