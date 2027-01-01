# Deployment checklist

## Before deployment

1. Run `vercel login` in your own terminal.
2. Run `vercel link` and select the intended Vercel project.
3. Confirm the public WhatsApp number and email.
4. Decide whether analytics should be enabled.
5. Confirm the production domain.

## Deploy

This repository is a static site. Vercel should serve the repository root with no framework preset.

```bash
vercel
```

Use a production deployment only after preview verification:

```bash
vercel --prod
```

## Post-deployment checks

- Home page loads
- All 27 products load
- Category filters work
- Product modal opens and closes
- Cart persists after reload
- Checkout validation works
- WhatsApp link uses the intended number
- Privacy page loads
- Mobile layout has no horizontal overflow
- Browser console and network have no errors
