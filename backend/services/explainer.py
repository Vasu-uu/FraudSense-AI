def generate_explanation(risk_level: str, indicators: list[str], phishing_prob: int) -> tuple[str, str]:
    if risk_level == "Safe":
        return (
            "This website appears legitimate. No major suspicious phishing indicators were found, and the domain structure looks healthy.",
            "Safe to proceed. However, always remain vigilant."
        )
    elif risk_level == "Suspicious":
        explanation = "This URL exhibits some concerning characteristics. "
        if indicators:
            explanation += f"Specifically, it was flagged for: {', '.join(indicators[:2])}."
        else:
            explanation += "The overall structure slightly deviates from normal traffic."
        return (
            explanation,
            "Proceed with caution. Do not enter any sensitive information unless you are absolutely sure."
        )
    else:  # Dangerous
        explanation = "This website is highly likely to be malicious. "
        if "Brand impersonation detected" in indicators:
            explanation += "It appears to be impersonating a known brand to steal your credentials. "
        if "No HTTPS encryption" in indicators or "Suspicious TLD" in indicators:
            explanation += "It uses an unsafe or highly suspicious domain structure. "
        
        return (
            explanation,
            "Avoid this website. Close the tab immediately and do not enter any credentials or download files."
        )
