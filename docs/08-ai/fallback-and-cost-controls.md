# Fallback and Cost Controls

Timeout 4s → fallback.  
Retry once.  
Budget tokens/run; hard stop AI for remainder of run.  
Cache identical context hashes.  
Deterministic replay: store chosen line id or generated hash when AI used.
