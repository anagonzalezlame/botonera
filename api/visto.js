// Respuestas a un aviso. Viajan por un canal aparte (el mismo nombre terminado en "-r").
// POST: lo llaman los botones "Visto" y "Voy" de la notificación.
// GET: lo consulta la botonera cuando el celular no puede escuchar a ntfy directamente.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  let d = req.method === 'POST' ? req.body : req.query;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch { d = null; } }
  const { canal, id, r } = d || {};
  if (typeof canal !== 'string' || !/^botonera-[\w-]{16,53}$/.test(canal) ||
      typeof id !== 'string' || !/^[a-z0-9]{6,16}$/.test(id))
    return res.status(400).json({ error: 'datos' });
  const url = `https://ntfy.sh/${canal}-r`, signal = AbortSignal.timeout(7000);
  try {
    if (req.method === 'POST') {
      if (r !== 'visto' && r !== 'voy') return res.status(400).json({ error: 'datos' });
      const q = await fetch(url, { method: 'POST', signal, body: `${id} ${r}` });
      return res.status(q.ok ? 200 : q.status).json({ ok: q.ok });
    }
    if (req.method !== 'GET') return res.status(405).json({ error: 'metodo' });
    const q = await fetch(`${url}/json?poll=1&since=1h`, { signal });
    if (!q.ok) return res.status(q.status).json({ error: 'ntfy' });
    let hallada = null;
    for (const l of (await q.text()).split('\n')) {
      try { const [i, x] = JSON.parse(l).message.split(' '); if (i === id && (x === 'visto' || x === 'voy')) hallada = x; } catch {}
    }
    return res.status(200).json({ r: hallada });
  } catch {
    return res.status(504).json({ error: 'ntfy' });
  }
};
