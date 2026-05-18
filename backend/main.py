from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.models.schemas import ScanRequest, ScanResponse
from backend.services.feature_extraction import extract_features
from backend.services.rule_engine import evaluate_rules
from backend.services.ml_classifier import classifier
from backend.services.threat_intel import check_threat_intelligence
from backend.services.content_analyzer import analyze_website_content
from backend.services.explainer import generate_explanation

app = FastAPI(title="FraudSense AI", description="Phishing and Malicious Link Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/scan", response_model=ScanResponse)
async def scan_url(request: ScanRequest):
    url = request.url
    
    # 1. Feature Extraction
    features = extract_features(url)
    
    # 2. Rule-based Engine
    rule_score, rule_indicators = evaluate_rules(features)
    
    # 3. ML Model Prediction
    phishing_prob, ml_confidence = classifier.predict(features)
    
    # 4. Threat Intelligence
    ti_score, ti_indicators = check_threat_intelligence(url, features.domain)
    
    # 5. Content Analysis
    content_score, content_indicators = analyze_website_content(url)
    
    # Combine indicators
    all_indicators = rule_indicators + ti_indicators + content_indicators
    # Deduplicate while preserving order
    all_indicators = list(dict.fromkeys(all_indicators))
    
    # Calculate final risk score (weighted average approach for demo)
    # ML is strong, rules are strong, TI is strong
    final_score = int(min(100, (rule_score * 0.4) + (phishing_prob * 0.4) + (ti_score * 0.1) + (content_score * 0.1)))
    
    # Determine risk level
    if final_score < 30:
        risk_level = "Safe"
    elif final_score < 70:
        risk_level = "Suspicious"
    else:
        risk_level = "Dangerous"
        
    # Generate Explanation
    ai_explanation, recommendation = generate_explanation(risk_level, all_indicators, phishing_prob)
    
    return ScanResponse(
        url=url,
        risk_score=final_score,
        risk_level=risk_level,
        phishing_probability=phishing_prob,
        indicators=all_indicators,
        ai_explanation=ai_explanation,
        recommendation=recommendation
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
