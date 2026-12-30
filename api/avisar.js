// Reenvía un aviso a ntfy cuando el celular no puede conectarse directamente.
// Solo acepta canales "botonera-…" largos y mensajes cortos, para que no sirva como reenvío abierto.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' });
  const { canal, texto } = req.body || {};
  if (typeof canal !== 'string' || !/^botonera-[\w-]{16,55}$/.test(canal) ||
      typeof texto !== 'string' || !texto.trim() || texto.length > 120)
    return res.status(400).json({ error: 'datos' });
  try {
    const r = await fetch('https://ntfy.sh/', {
      method: 'POST',
      signal: AbortSignal.timeout(7000),
      body: JSON.stringify({ topic: canal, title: 'Botonera', message: texto, priority: 4 }),
    });
    return res.status(r.ok ? 200 : r.status).json({ ok: r.ok });
  } catch {
    return res.status(504).json({ error: 'ntfy' });
  }
};
