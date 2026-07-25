# Deployment and CI/CD

Vercel preview per PR; main → production.  
CI: typecheck, lint, unit, content validate, build.  
Migrations when DB exists. Rollback = prior deploy. Backups = Supabase PITR when enabled.
