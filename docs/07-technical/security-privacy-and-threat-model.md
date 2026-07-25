# Security, Privacy, and Threat Model

Threats: save tampering, prompt injection, PII in LLM, XSS via generated markdown, analytics leakage, dependency vulns.

Controls: sanitise AI text as plain text; schema allowlists; no secrets client-side; minimise PII; CSP; dependency audit in CI; rate-limit AI route.
