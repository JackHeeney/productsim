# Structured Output Contracts

```json
{
  "line": "string max 280",
  "emotion": "neutral|smile|concern|firm|tired",
  "claimedFactIds": [],
  "safe": true
}
```

Reject if: unknown fact ids, numbers not in allowlist, HTML tags, tool calls, length overflow. Fallback to authored `fallbackLineId`.
