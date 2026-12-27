/* Speelteller: hoe vaak en hoe lang er gespeeld wordt (zie /speelteller.js).
 *
 *   POST (sendBeacon, platte tekst)  body { spel, wie, sessie, start, sec, site }
 *        Bewaart of overschrijft één speelbeurt onder  b/<datum>/<spel>/<sessie>.
 *   GET  ?actie=overzicht&dagen=28   header x-ouder-sessie (ouderportaal van de Planeetmakers)
 *        -> { beurten: [{ spel, wie, start, laatst, sec }] }
 *        Alleen voor het gezin van de sites zelf (het gezin achter jakevanpelt.com).
 *
 * Er wordt niets anders bewaard dan wat hierboven staat: geen IP-adres, geen spelinhoud.
 */
import { getStore } from '@netlify/blobs'
import { ouderVan } from '../lib/planeet-gezin.mjs'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, x-ouder-sessie',
}
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...CORS } })

const SPELLEN = ['planeten', 'supervrienden', 'fossil-diggers', 'kizzo']
const schoon = (t, n) => String(t || '').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, n)
const dag = (ms) => new Date(ms).toISOString().slice(0, 10)

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  const store = getStore('speelteller')
  const url = new URL(req.url)

  if (req.method === 'POST') {
    let b
    try { b = JSON.parse(await req.text()) } catch { return json({ fout: 'geen json' }, 400) }
    const spel = schoon(b.spel, 20)
    const sessie = schoon(b.sessie, 24)
    const sec = Math.round(Number(b.sec))
    const nu = Date.now()
    const start = Number(b.start)
    if (!SPELLEN.includes(spel) || !sessie || !(sec > 0 && sec <= 12 * 3600)) return json({ fout: 'ongeldig' }, 400)
    if (!(start > nu - 2 * 86400000 && start <= nu + 60000)) return json({ fout: 'tijd' }, 400)
    const beurt = { spel, wie: schoon(b.wie, 20) || 'onbekend', start, laatst: nu, sec, site: schoon(b.site, 40) }
    await store.set(`b/${dag(start)}/${spel}/${sessie}`, JSON.stringify(beurt))
    return json({ ok: true })
  }

  if (url.searchParams.get('actie') === 'overzicht') {
    const planeten = getStore('planeten')
    const ouder = await ouderVan(planeten, req)
    const eigen = await planeten.get('_etalage/jakevanpelt.com', { type: 'json' }).catch(() => null)
    if (!ouder || !eigen || ouder.familie !== eigen.familie) return json({ fout: 'niet ingelogd' }, 401)
    const dagen = Math.min(120, Math.max(1, Number(url.searchParams.get('dagen')) || 28))
    const beurten = []
    for (let i = 0; i < dagen; i++) {
      const { blobs } = await store.list({ prefix: `b/${dag(Date.now() - i * 86400000)}/` })
      const delen = await Promise.all(blobs.map((x) => store.get(x.key, { type: 'json' }).catch(() => null)))
      for (const d of delen) if (d) beurten.push({ spel: d.spel, wie: d.wie, start: d.start, laatst: d.laatst, sec: d.sec })
    }
    return json({ beurten })
  }
  return json({ fout: 'onbekende actie' }, 400)
}
