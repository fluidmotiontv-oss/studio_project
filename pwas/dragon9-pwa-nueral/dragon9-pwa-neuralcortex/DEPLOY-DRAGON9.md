# Deploy to Dragon9 (Neural Cortex)

One module, one block of commands. Copy-paste the whole block.

```bash
cd ~/neuralcortex
npm install
npm run build
mkdir -p /var/www/html/pwas/neural-cortex
cp -r dist/* /var/www/html/pwas/neural-cortex/
```

Then open: `http://10.9.0.1/pwas/neural-cortex/`

Notes:
- Needs GEMINI_API_KEY in .env.local for the Oracle features
  (aether9). Without it the app still runs — only the AI chat is off.
- neural-cortex uses its bundled server (npm start) only if you want
  the server-side Gemini route; the static build works standalone.
- PWA: installable! Open in Chrome/Edge -> "Add to Home Screen".
  Icons + offline cache included.
