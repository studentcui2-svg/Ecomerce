# Environment Configuration Guide

## Frontend API Configuration

The frontend can connect to either:

- **Local backend**: `http://localhost:4242`
- **Railway production**: `https://nerozyserver-production-4128.up.railway.app`

### For Local Development

Create or update `Frontend/.env.local`:

```
VITE_API_BASE=http://localhost:4242
```

### For Production/Railway Testing

Use `Frontend/.env` (default):

```
VITE_API_BASE=https://nerozyserver-production-4128.up.railway.app
```

### How to Switch

1. **Local development mode:**

   - Ensure `.env.local` exists with `VITE_API_BASE=http://localhost:4242`
   - Start local backend: `cd server && npm start`
   - Start frontend: `cd Frontend && npm run dev`

2. **Production mode:**

   - Delete or rename `.env.local`
   - Frontend will use Railway URL from `.env`

3. **Quick toggle:**
   - Comment/uncomment the `VITE_API_BASE` line in `.env.local`
   - Restart the dev server (`npm run dev`)

**Note:** `.env.local` takes precedence over `.env` and is gitignored for local settings.
