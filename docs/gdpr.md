# GDPR Compliance Policy

**General Data Protection Regulation (GDPR) Compliance**

**Data Controller:** Apollo AI Systems  
**Version:** 1.0.0  
**Last Updated:** January 1, 2024  
**Effective Date:** January 1, 2024

---

## 1. Introduction

Apollo-0.1 is fully compliant with the **General Data Protection Regulation (GDPR)** (Regulation (EU) 2016/679). This document describes our GDPR compliance measures.

## 2. Lawful Basis for Processing

| Processing Activity | Lawful Basis |
|--------------------|--------------|
| Account creation | Contractual necessity |
| AI conversation | Legitimate interest + Consent |
| Conversation storage | Consent |
| Security & audit logs | Legal obligation |
| Avatar personalization | Consent |
| Admin analytics | Legitimate interest |

## 3. Data Subject Rights (Article 15-22)

### Article 15 - Right of Access
Users can export all their data via: Settings → Privacy → Export My Data

### Article 16 - Right to Rectification
Users can update their profile information via the Settings screen.

### Article 17 - Right to Erasure
Users can request data deletion via: Settings → Privacy → Delete My Data
- Requests are processed within **30 days**
- Data is permanently anonymized/deleted

### Article 18 - Right to Restrict Processing
Users can contact privacy@apollo.app to restrict specific processing.

### Article 20 - Right to Data Portability
Data export is available in JSON format via the GDPR export endpoint.

### Article 21 - Right to Object
Users can object to data processing by contacting: gdpr@apollo.app

### Article 22 - Automated Decision-Making
Apollo-0.1 does not use automated decision-making or profiling that produces legal effects.

## 4. Data Protection Principles (Article 5)

- **Lawfulness, fairness, transparency**: Clear privacy notices provided
- **Purpose limitation**: Data collected only for specified purposes
- **Data minimisation**: Only necessary data is collected
- **Accuracy**: Users can update their data
- **Storage limitation**: Clear retention policies defined
- **Integrity & confidentiality**: AES-256-GCM encryption
- **Accountability**: Comprehensive audit logging

## 5. Technical & Organizational Measures (Article 32)

### Technical Measures:
- 🔐 AES-256-GCM encryption at rest
- 🔒 TLS 1.3 encryption in transit
- 🔑 JWT with RSA-256 for authentication
- 📱 Two-Factor Authentication (2FA)
- 🛡️ Rate limiting and DDoS protection
- 📝 Comprehensive audit logging

### Organizational Measures:
- Data Protection Impact Assessment (DPIA) conducted
- Privacy by Design principles applied
- Staff data protection training
- Incident response procedures
- Regular security audits

## 6. Data Retention Policy

| Data Category | Retention Period | Deletion Method |
|---------------|-----------------|-----------------|
| User accounts | Until deletion request | Permanent anonymization |
| Conversations | Until user deletes | Secure deletion |
| Access logs | 2 years | Automated purge |
| Legal records | 5 years | Secure archival |
| Deletion requests | 30 days processing + 1 year record | Secure deletion |

## 7. International Transfers (Article 46)

When data is transferred outside the EU/EEA (e.g., to Anthropic AI for processing):
- Standard Contractual Clauses (SCCs) are used
- Anthropic maintains EU data processing agreements
- No unnecessary cross-border transfers

## 8. Data Breach Notification (Article 33-34)

In case of a data breach:
- **Supervisory authority**: Notified within **72 hours**
- **Affected users**: Notified without undue delay (within 72 hours)
- **Breach log**: Maintained per Article 33(5)

## 9. Data Protection Officer

**DPO Contact:**  
Email: dpo@apollo.app  
Response time: 72 hours

## 10. Supervisory Authority

Users may lodge complaints with their local supervisory authority. EU supervisory authorities list: https://edpb.europa.eu

---

*Apollo-0.1 GDPR Policy v1.0.0 — Compliant with Regulation (EU) 2016/679*
