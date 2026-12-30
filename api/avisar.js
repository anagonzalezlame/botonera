// Reenvía un aviso a ntfy cuando el celular no puede conectarse directamente.
// Solo acepta canales "botonera-…" largos y mensajes cortos, para que no sirva como reenvío abierto.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' });
  let d = req.body;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch { d = null; } }
  const { canal, texto, id } = d || {};
  if (typeof canal !== 'string' || !/^botonera-[\w-]{16,53}$/.test(canal) ||
      (id !== undefined && !/^[a-z0-9]{6,16}$/.test(id)) ||
      typeof texto !== 'string' || !texto.trim() || texto.length > 120)
    return res.status(400).json({ error: 'datos' });
  // Los mismos botones que arma index.html en el envío directo. Sin id (versión anterior de la página), va sin botones.
  const boton = (label, r) => ({ action: 'http', label, method: 'POST', clear: true,
    url: `https://${req.headers.host}/api/visto`,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ canal, id, r }) });
  try {
    const r = await fetch('https://ntfy.sh/', {
      method: 'POST',
      signal: AbortSignal.timeout(7000),
      body: JSON.stringify({ topic: canal, title: 'Botonera', message: texto, priority: 4,
        actions: id ? [boton('Visto', 'visto'), boton('Voy', 'voy')] : undefined }),
    });
    return res.status(r.ok ? 200 : r.status).json({ ok: r.ok });
  } catch {
    return res.status(504).json({ error: 'ntfy' });
  }
};
