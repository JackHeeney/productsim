# NPC Context and Prompt Contract

Server assembles:

- character card (goals, style, knowledge allowlist)  
- scene objective  
- approved facts JSON  
- last N player choices (ids/labels only)  
- banned claims list  

Never send: hidden formulas, API keys, raw PII, full save blob, other users’ data.

System instruction: “You are an actor. If unsure, say you don’t know. Do not invent metrics.”
