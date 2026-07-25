# Auth, Save, and Sync

| Mode | Behaviour |
|---|---|
| Anonymous | Local save; warn before clear |
| Authenticated | Supabase upsert; conflict = latest updated_at wins + prompt |

Save payload = serialised `RunState` + contentVersion.  
Offline: queue cloud sync. Interrupted tab: autosave on decision resolve.
