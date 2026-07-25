# Content Runtime

1. Load pack JSON for industry  
2. Zod parse → fail closed with error screen  
3. Engine references ids only  
4. Migrations: `contentVersion` on save; run migrator or force restart with notice  

Validator CI script: `pnpm content:validate`.
