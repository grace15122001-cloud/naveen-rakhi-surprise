# Raksha Bandhan Surprise — Naveen ❤️ Hepzi

A mobile-first React + Vite Raksha Bandhan invitation with:
- 10 progressively emotional YES/NO questions
- YES-only playful interaction
- 10 different celebration animations
- final celebration
- real browser camera capture with upload fallback
- PNG export using html2canvas
- QR code based on the deployed site URL
- secure serverless email architecture with SMTP credentials kept server-side

## 1. Install

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal.

## 2. Email setup

The frontend does NOT contain an email password or API key.

For Vercel:
1. Deploy this repository/project.
2. Add the serverless function at `api/send-rakhi.js`.
3. Install the function dependency from `api/package.json` (or install `nodemailer` in the project root if your deployment setup requires one dependency tree).
4. In Vercel Environment Variables, set:
   - SMTP_HOST
   - SMTP_PORT
   - SMTP_USER
   - SMTP_PASS
   - SMTP_FROM
5. Redeploy.
6. The frontend posts the PNG data to `/api/send-rakhi`.

The recipient is configured as `grace15122001@gmail.com` in the UI request and can be changed in `src/main.jsx`.

Do not put SMTP credentials in variables beginning with `VITE_`.

## 3. QR code

For production, set:

```env
VITE_SITE_URL=https://your-public-domain.example
```

If `VITE_SITE_URL` is not set, the app uses `window.location.origin`. Therefore it will not intentionally generate a localhost QR code after deployment.

## 4. Deployment

### Vercel
- Import the project.
- Framework preset: Vite.
- Build command: `npm run build`
- Output directory: `dist`
- Add environment variables.
- Deploy.

### Netlify
- Build command: `npm run build`
- Publish directory: `dist`
- For email, deploy `api/send-rakhi.js` through a compatible Netlify function adapter or use a separate secure serverless endpoint and set `VITE_EMAIL_ENDPOINT`.

### GitHub Pages
GitHub Pages is suitable for the frontend, but it cannot safely hold SMTP credentials. Host the email endpoint separately and set `VITE_EMAIL_ENDPOINT` to that HTTPS endpoint.

## 5. Customize

Edit the constants near the top of `src/main.jsx`:
- `SITE_URL`
- `EMAIL_ENDPOINT`
- `questions`
- recipient email in `sendAcceptance()`

Names/date/content are visible in the UI and can be changed directly in the JSX.

## Camera notes

Camera access requires HTTPS in normal production use (localhost is also allowed for development). If permission is denied or unavailable, the app provides an image-upload fallback.

The app never claims an email was sent unless the serverless endpoint returns success.

## Accessibility/performance

- Semantic buttons and headings
- Large touch targets
- `playsInline` camera
- `prefers-reduced-motion` support
- Lightweight CSS/Framer Motion effects
- No external GIF assets required
