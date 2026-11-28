const { list, get } = require('@vercel/blob');
module.exports = async (req, res) => {
  const key = process.env.READ_KEY;
  if (!key || req.query.key !== key) { res.status(401).json({ error: 'auth' }); return; }
  try {
    const form = String(req.query.f || '').replace(/[^a-z0-9-]/g, '');
    const { blobs } = await list({ prefix: 'responses/' + (form ? form + '/' : '') });
    const out = [];
    for (const b of blobs.slice(0, 50)) {
      const r = await get(b.pathname, { access: 'private' });
      const txt = await new Response(r.stream).text();
      out.push(JSON.parse(txt));
    }
    res.status(200).json({ count: out.length, responses: out });
  } catch (e) { res.status(500).json({ error: String(e && e.message || e) }); }
};
