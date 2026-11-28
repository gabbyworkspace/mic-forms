const { list, get } = require('@vercel/blob');
module.exports = async (req, res) => {
  const key = process.env.READ_KEY;
  if (!key || req.query.key !== key) { res.status(401).json({ error: 'auth' }); return; }
  try {
    const form = String(req.query.f || '').replace(/[^a-z0-9-]/g, '');
    const id = String(req.query.id || '').replace(/[^a-zA-Z0-9-]/g, '');
    const { blobs } = await list({ prefix: 'audio/' + (form ? form + '/' : '') });
    if (!id) { res.status(200).json({ count: blobs.length, audio: blobs.map(b => ({ path: b.pathname, size: b.size, at: b.uploadedAt })) }); return; }
    const b = blobs.find(x => x.pathname.includes(id));
    if (!b) { res.status(404).json({ error: 'not found' }); return; }
    const r = await get(b.pathname, { access: 'private' });
    const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
    res.status(200).json({ path: b.pathname, base64: buf.toString('base64') });
  } catch (e) { res.status(500).json({ error: String(e && e.message || e) }); }
};
