import express from 'express';
import { randomInt } from 'node:crypto';

const app = express();
app.use(express.json());
const otps = new Map();

app.post('/api/send-otp', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email.includes('@')) return res.status(400).json({ ok: false });
  const otp = String(randomInt(100000, 1000000));
  otps.set(email, { otp, expires: Date.now() + 2 * 60 * 1000, tries: 0 });
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { email: process.env.MAIL_USER },
        to: [{ email }],
        subject: 'Your verification OTP',
        textContent: `Your OTP is ${otp}. It is valid for 2 minutes.`,
      }),
    });
    if (!r.ok) throw new Error(await r.text());
    res.json({ ok: true });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ ok: false });
  }
});

app.post('/api/verify-otp', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const saved = otps.get(email);
  const ok = !!saved && saved.tries++ < 5 && Date.now() < saved.expires && saved.otp === req.body.otp;
  if (ok) otps.delete(email);
  res.status(ok ? 200 : 400).json({ ok });
});

app.use(express.static('dist'));
app.listen(process.env.PORT || 3001, () => console.log('Server running'));
