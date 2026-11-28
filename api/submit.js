const { put } = require('@vercel/blob');
module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'method' }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const form = String(body.form || '').replace(/[^a-z0-9-]/g, '').slice(0, 40);
    if (!form) { res.status(400).json({ error: 'form' }); return; }
    const raw = JSON.stringify({ form, who: body.who || {}, answers: body.answers || {}, audios: body.audios || {}, lang: body.lang || '', questions: body.questions || {}, receivedAt: new Date().toISOString() });
    if (raw.length > 200000) { res.status(413).json({ error: 'size' }); return; }
    const id = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    await put(`responses/${form}/${id}.json`, raw, { access: 'private', contentType: 'application/json', addRandomSuffix: false });
    res.status(200).json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'save' }); }
};
