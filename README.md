# Svarni Jewellery

Static portfolio/resume showcase for a Maharashtrian jewellery catalogue.

Production-oriented jewellery catalogue and lead-generation platform.

## Stack

- Semantic HTML
- Modular static CSS
- Vanilla JavaScript
- JSON product catalogue
- Vercel-compatible static hosting

## Local development

Open `index.html` through a local static server, or run:

```bash
python -m http.server 8000
```

Then visit `http://127.0.0.1:8000`.

## Git workflow

- Create feature branches from `main`.
- Open pull requests for every change.
- CI must pass before merge.
- Never commit `.env`, credentials, UPI IDs, or database dumps.
- Use a normal merge or squash merge and delete feature branches after merge.
