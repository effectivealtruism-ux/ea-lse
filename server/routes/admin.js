import express from 'express';
import { issueToken } from '../auth.js';

const router = express.Router();

router.post('/login', (req, res) => {
  const { password } = req.body || {};
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    return res.status(500).json({
      error: 'Server misconfigured: set ADMIN_PASSWORD in your .env file.',
    });
  }

  if (typeof password === 'string' && password === adminPassword) {
    return res.json({ valid: true, token: issueToken() });
  }

  return res.status(401).json({ valid: false });
});

export default router;
