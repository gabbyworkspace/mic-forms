const { put } = require('@vercel/blob');
module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'method' }); return; }
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const form = String(b.form || '').replace(/[^a-z0-9-]/g, '').slice(0, 40);
    const q = String(b.q || '').replace(/[^0-9a-z-]/gi, '').slice(0, 10);
    const lang = String(b.lang || '').replace(/[^a-zA-Z-]/g, '').slice(0, 10);
    if (!form || !b.data) { res.status(400).json({ error: 'input' }); return; }
    const buf = Buffer.from(String(b.data), 'base64');
    if (buf.length > 3600000) { res.status(413).json({ error: 'size' }); return; }
    const type = /mp4|aac|m4a/.test(String(b.type)) ? 'audio/mp4' : (/ogg/.test(String(b.type)) ? 'audio/ogg' : 'audio/webm');
    const ext = type === 'audio/mp4' ? 'm4a' : (type === 'audio/ogg' ? 'ogg' : 'webm');
    const id = Date.now() + '-q' + q + '-' + lang + '-' + Math.random().toString(36).slice(2, 8);
    await put(`audio/${form}/${id}.${ext}`, buf, { access: 'private', contentType: type, addRandomSuffix: false });
    res.status(200).json({ ok: true, id });
  } catch (e) { res.status(500).json({ error: 'save' }); }
};
