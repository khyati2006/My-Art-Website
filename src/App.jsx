import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { ART, ARTIST, MEDIA, REVIEWS, POSTS, FAQ, ACRYLIC_CATS, FRAMING } from './data.js'
import PAL from './palettes.json'
import COL from './colours.json'
import PROC from './process.json'
import ABOUT_DIMS from './about.json'
import DIMS from './dims.json'

/* ---------- helpers ---------- */
const inr = n => '₹' + n.toLocaleString('en-IN')
ART.forEach(a => { a.img = a.views[0].img })
const bySlug = s => ART.find(a => a.slug === s)
// Dated works newest first; undated works after them, in the order they are listed in data.js.
const byNewest = (a, b) => (b.date || '0').localeCompare(a.date || '0') || ART.indexOf(a) - ART.indexOf(b)
const byOldest = (a, b) => (!a.date) - (!b.date) || (a.date || '').localeCompare(b.date || '') || ART.indexOf(a) - ART.indexOf(b)
const titleKey = t => t.replace(/^(the|a|an) /i, '')
const byTitle = (a, b) => titleKey(a.t).localeCompare(titleKey(b.t), 'en', { sensitivity: 'base' })
const newest = [...ART].sort(byNewest)
const ratio = a => { const d = DIMS[a.img || a]; return d ? d[1] / d[0] : 1 }
const src = (img, s) => `art/${img}${s ? '-s' : ''}.webp`
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const when = a => a.date ? `${MONTHS[+a.date.slice(5, 7) - 1]} ${a.date.slice(0, 4)}` : ''
const size = a => a.w ? `${a.w} × ${a.h} cm` : ''
const metaLine = a => [`${MEDIA[a.m].name} on ${MEDIA[a.m].support}`, size(a), a.date?.slice(0, 4)].filter(Boolean).join(', ')
const priceText = a => a.st === 'Available' ? (a.p ? inr(a.p) : 'Price on request') : a.st
const sizePrice = a => [size(a) || 'Size on request', a.st === 'Available' ? (a.p ? inr(a.p) : 'Price on request') : null].filter(Boolean).join(' · ')
const hasSizes = ART.every(a => a.w)
const hasPrices = ART.some(a => a.p)
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const dist = (x, y) => { const a = hexRgb(x), b = hexRgb(y); return Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.2, a[2] - b[2]) }
// Share of an artwork's pixels that read as a swatch colour (measured by scripts/colours.py).
const colourShare = (a, hex) => (COL[a.img] || {})[hex] || 0
// Which swatch a colour from an artwork's palette belongs to (same rules as scripts/colours.py).
function swatchFor(hex) {
  const [r, g, b] = hexRgb(hex).map(v => v / 255)
  const lin = c => c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92
  const y = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  const L = 116 * (y > 0.008856 ? Math.cbrt(y) : 7.787 * y + 16 / 116) - 16
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = (mx - mn) || 1e-6, sat = mx ? (mx - mn) / mx : 0
  const h = 60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4)
  let n
  if (sat < 0.16 || mx < 0.13) n = L > 80 ? 'White' : L < 22 ? 'Black' : 'Grey'
  else if (h >= 345 || h < 15) n = L > 62 ? 'Pink' : 'Red'
  else if (h < 40) n = L < 45 ? 'Brown' : 'Orange'
  else if (h < 70) n = L < 45 ? 'Brown' : 'Yellow'
  else if (h < 160) n = L < 38 ? 'Dark green' : 'Green'
  else if (h < 195) n = 'Teal'
  else if (h < 250) n = L < 38 ? 'Navy' : 'Blue'
  else if (h < 290) n = 'Purple'
  else n = L > 50 ? 'Pink' : 'Purple'
  return SEARCH_SWATCHES.find(([x]) => x === n)[1]
}
// Search: every word typed must match a word the artwork is described by.
const STOP = new Set(['a', 'an', 'the', 'of', 'and', 'in', 'on', 'with', 'by', 'art', 'artwork', 'painting', 'drawing', 'sketch', 'piece', 'work', 'picture', 'k', 'khyati'])
const stem = w => w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1')
const words = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(Boolean)
const hay = a => (a._h ||= words(`${a.t} ${a.d} ${a.mat} ${a.k || ''} ${MEDIA[a.m].name} ${MEDIA[a.m].long} ${a.cat ? a.cat.replace('-', ' ') : ''} ${a.framed ? 'framed' : ''} ${a.st}`).map(stem))
// Words of 4+ letters also match longer words that start with them ("temp" finds temple); short words must match exactly.
const matches = (a, q) => words(q).filter(w => !STOP.has(w)).map(stem).every(w => hay(a).some(h => w.length >= 4 ? h.startsWith(w) : h === w))
const FRAME_HEX = { Black: '#1c1b1a', White: '#f7f5f0', 'Natural wood': '#c8a173', 'Walnut brown': '#5a3b26', Gold: '#c9a24a' }

function useHash() {
  const get = () => location.hash.slice(1) || 'home'
  const [h, set] = useState(get)
  useEffect(() => { const f = () => { set(get()); window.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return h
}
function useStored(key, init) {
  const [v, set] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? init } catch { return init } })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* storage unavailable */ } }, [key, v])
  return [v, set]
}

/* ---------- small parts ---------- */
const Heart = ({ on }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.8-7.6-10.5A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.6 2.5c0 5.7-7.6 10.5-7.6 10.5z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" /></svg>
const Arrow = ({ left }) => <svg viewBox="0 0 24 24" aria-hidden="true" className="ico"><path d={left ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>

function Status({ a }) {
  return <span className={'status s-' + a.st.replace(/ /g, '').toLowerCase()}><i aria-hidden="true" />{a.st}</span>
}

function Ramp({ m, big }) {
  const md = MEDIA[m]
  return <div className={'ramp' + (big ? ' big' : '')} aria-label={`${md.name} tone chart`}>
    {md.ramp.map((c, i) => <span key={c} style={{ '--c': c }}><b />{big && <em>{md.rampLabel[i]}</em>}</span>)}
  </div>
}

function Chart({ a, onPick }) {
  const p = PAL[a.img] || []
  return <ol className="chart" aria-label={`Colours in ${a.t}`}>
    {p.map(s => <li key={s.hex}>
      <button type="button" style={{ '--c': s.hex }} onClick={() => onPick?.(s.hex)} aria-label={`Find artworks with colour ${s.hex}`} disabled={!onPick}><b /></button>
      <span className="hex">{s.hex.toUpperCase()}</span><span className="pct">{Math.round(s.share * 100)}%</span>
    </li>)}
  </ol>
}

function Strip({ a }) {
  const p = PAL[a.img] || []
  return <div className="pstrip" role="img" aria-label={`Colour proportions of ${a.t}: ${p.map(x => `${x.hex} ${Math.round(x.share * 100)}%`).join(', ')}`}>
    {p.map(s => <span key={s.hex} style={{ '--c': s.hex, flexGrow: s.share }} />)}
  </div>
}

function Work({ a, favs, toggle, sizes = '(max-width: 600px) 90vw, 30vw' }) {
  const on = favs.includes(a.slug), more = a.views.length > 1
  return <article className="work">
    <a href={'#art-' + a.slug} className={'mount' + (more ? ' has-alt' : '')}>
      <img src={src(a.img, true)} srcSet={`${src(a.img, true)} 640w, ${src(a.img)} 1600w`} sizes={sizes} alt={`${a.t}, ${MEDIA[a.m].name.toLowerCase()}`} loading="lazy" style={{ aspectRatio: 1 / ratio(a) }} />
      {more && <img className="alt" src={src(a.views[1].img, true)} alt="" aria-hidden="true" loading="lazy" />}
      <span className="badges">{a.framed && <span className="badge">Framed</span>}{more && <span className="badge"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="13" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M8 3.5h11.5a1.5 1.5 0 0 1 1.5 1.5v11.5" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>{a.views.length} photos</span>}</span>
    </a>
    <div className="cap">
      <div><h3><a href={'#art-' + a.slug}>{a.t}</a></h3><p className="meta">{MEDIA[a.m].name} on {MEDIA[a.m].support}{a.date ? `, ${a.date.slice(0, 4)}` : ''}</p><p className="meta sp">{sizePrice(a)}</p></div>
      <button type="button" className={'fav' + (on ? ' on' : '')} aria-pressed={on} aria-label={(on ? 'Remove ' : 'Save ') + a.t} onClick={() => toggle(a.slug)}><Heart on={on} /></button>
    </div>
    <p className="row-price"><Status a={a} /></p>
  </article>
}

function Prepared({ text, subject, onReset }) {
  const [copied, setCopied] = useState('')
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied('Copied to clipboard') } catch { setCopied('Copy did not work here. Select the text above instead.') } }
  return <div className="prepared" role="status">
    <h3>Your message is ready to send</h3>
    <p className="note">This site cannot send messages by itself yet. Send it on WhatsApp, by email, or copy it.</p>
    <pre>{text}</pre>
    <div className="actions">
      <a className="btn primary" href={`https://wa.me/${ARTIST.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">Send on WhatsApp</a>
      <a className="btn" href={`mailto:${ARTIST.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}>Email {ARTIST.email}</a>
      <button className="btn" type="button" onClick={copy}>Copy message</button>
      <button className="btn ghost" type="button" onClick={onReset}>Edit</button>
    </div>
    {copied && <p className="note" aria-live="polite">{copied}</p>}
  </div>
}

function Newsletter({ id, dark }) {
  const [list, setList] = useStored('k-news', [])
  const [v, setV] = useState(''), [msg, setMsg] = useState('')
  const submit = e => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(v)) { setMsg('Enter an email address like name@example.com.'); return }
    setList([...new Set([...list, v])]); setV(''); setMsg('You are on the list. (Preview: addresses are kept in this browser until a mailing service is connected.)')
  }
  return <form className={'news' + (dark ? ' dark' : '')} onSubmit={submit} noValidate>
    <label htmlFor={id}>New artwork, by email, about once a month</label>
    <div className="news-row"><input id={id} type="email" autoComplete="email" placeholder="name@example.com" value={v} onChange={e => setV(e.target.value)} /><button className="btn primary">Subscribe</button></div>
    <p className="note" aria-live="polite">{msg}</p>
  </form>
}

/* ---------- header / footer ---------- */
const NAV = [['work', 'Collection'], ['about', 'About'], ['process', 'Behind the art'], ['reviews', 'Reviews'], ['journal', 'Journal'], ['personalisations', 'Personalisations']]
function Header({ view, favs }) {
  return <header className="top">
    <p className="preview-bar">Preview: sizes, prices, reviews and contact details are placeholders until confirmed.</p>
    <div className="bar">
      <a href="#home" className="brand" aria-label="K, home"><span className="k">K</span><span className="brand-sub">{ARTIST.tagline}</span></a>
      <nav aria-label="Main">{NAV.map(([h, n]) => <a key={h} href={'#' + h} aria-current={view === h ? 'page' : undefined}>{n}</a>)}</nav>
      <a className="saved" href="#saved" aria-label={`Saved artworks: ${favs.length}`}><Heart on={favs.length > 0} /><span>{favs.length}</span></a>
    </div>
  </header>
}
function Footer() {
  return <footer className="foot">
    <div className="wrap foot-grid">
      <div>
        <p className="k foot-k">K</p>
        <p>Pencil, charcoal, acrylic and ink by {ARTIST.name}, made by hand in {ARTIST.city}.</p>
        <Newsletter id="n-foot" />
      </div>
      <div><h4>Collection</h4><a href="#work">All artwork</a><a href="#work-pencil">Pencil sketches</a><a href="#work-charcoal">Charcoal art</a><a href="#work-acrylic">Acrylic paintings</a>{Object.entries(ACRYLIC_CATS).map(([k, n]) => <a key={k} className="sub" href={'#work-acrylic-' + k}>{n}</a>)}<a href="#work-ink">Mandala and ink</a><a href="#sold">Sold collection</a><a href="#saved">Saved</a></div>
      <div><h4>Studio</h4><a href="#about">About</a><a href="#process">Behind the art</a><a href="#journal">Journal</a><a href="#reviews">Reviews</a></div>
      <div><h4>Contact</h4><a href="#personalisations">Personalisations</a><a href="#faq">Questions</a><a href={ARTIST.instagram} target="_blank" rel="noopener">Instagram</a><a href={`https://wa.me/${ARTIST.whatsapp}`} target="_blank" rel="noopener">WhatsApp</a></div>
    </div>
    <p className="wrap fine">© 2026 {ARTIST.name}. All artworks and photographs on this site are the artist’s own. Please do not reproduce them without permission.</p>
  </footer>
}

/* ---------- home ---------- */
function Home({ favs, toggle }) {
  const month = ART.find(a => a.month)
  const latest = newest[0], latestImg = latest.views[1]?.img || latest.img
  const count = m => ART.filter(a => a.m === m).length
  return <>
    <section className="hero wrap">
      <a className="niche" href={'#art-' + month.slug} aria-label={`${month.t}, the artwork of the month`}>
        <img src={src(month.img)} alt={`${month.t}, ${MEDIA[month.m].name.toLowerCase()} drawing`} fetchPriority="high" style={{ aspectRatio: 1 / ratio(month) }} />
      </a>
      <aside className="hero-sheet">
        <p className="kicker">{ART.length} original works by {ARTIST.name}</p>
        <h1>Deities in charcoal, forests in colour</h1>
        <p className="lead">Temple gods drawn out of deep black, saints and children in fine pencil, and acrylic canvases full of rivers, flowers and animals. Made by hand in {ARTIST.city}.</p>
        <a className="btn primary wide" href="#work">Explore my art</a>
        <div className="month">
          <p className="label">Artwork of the month</p>
          <p className="month-t"><a href={'#art-' + month.slug}>{month.t}</a></p>
          <p className="meta">{metaLine(month)}</p>
          <p className="label strip-label">Its tones, measured from the photograph</p>
          <Strip a={month} />
        </div>
      </aside>
    </section>

    <section className="wrap section">
      <h2 className="h2">Four ways of working</h2>
      <div className="media-rows">
        {Object.entries(MEDIA).map(([m, md]) => {
          const list = newest.filter(a => a.m === m)
          return <div className="media-row" key={m}>
            <div className="media-text">
              <h3 className="h3"><a href={'#work-' + m}>{md.long}</a></h3>
              <Ramp m={m} big />
              <p>{md.line}</p>
              <a className="link" href={'#work-' + m}>{count(m) === 1 ? 'See the work' : `See all ${count(m)} works`}<Arrow /></a>
            </div>
            <div className={'media-thumbs n' + Math.min(list.length, 3)}>
              {list.slice(0, 3).map(a => <a key={a.slug} href={'#art-' + a.slug} className="hang thumb"><img src={src(a.img, true)} alt={a.t} loading="lazy" style={{ aspectRatio: 1 / ratio(a) }} /></a>)}
            </div>
          </div>
        })}
      </div>
      <SectionTiles links />
    </section>

    <section className="latest">
      <div className="wrap latest-grid">
        <a href={'#art-' + latest.slug} className="hang"><img src={src(latestImg)} alt={latest.t} loading="lazy" style={{ aspectRatio: 1 / ratio(latestImg) }} /></a>
        <div>
          <h2 className="h2">Recently finished</h2>
          <h3 className="h3"><a href={'#art-' + latest.slug}>{latest.t}</a></h3>
          <p className="meta">{metaLine(latest)}{latest.date ? `. Signed ${when(latest)}.` : ''}</p>
          <p className="story">{latest.d}</p>
          <p className="row-price"><span className="price">{priceText(latest)}</span><Status a={latest} /></p>
          <a className="btn" href={'#art-' + latest.slug}>View the artwork</a>
        </div>
      </div>
    </section>

    <section className="wrap section">
      <div className="head-row"><h2 className="h2">New arrivals</h2><a className="link" href="#work">Full collection<Arrow /></a></div>
      <Scroller>{newest.slice(0, 8).map(a => <Work key={a.slug} a={a} favs={favs} toggle={toggle} sizes="300px" />)}</Scroller>
    </section>

    {REVIEWS.some(r => !r.sample) && <section className="wrap section">
      <div className="head-row"><h2 className="h2">What buyers say</h2><a className="link" href="#reviews">All reviews<Arrow /></a></div>
      <ReviewList list={REVIEWS.filter(r => !r.sample).slice(0, 3)} />
    </section>}

    <section className="wrap section">
      <div className="head-row"><h2 className="h2">Find a piece by its colours</h2><a className="link" href="#work">Open the colour search<Arrow /></a></div>
      <p className="sub">Every artwork’s colours are measured from its photograph. Pick a colour to see the works with the most of it.</p>
      <div className="swatch-wall">
        {SEARCH_SWATCHES.map(([n, c]) => <a key={c} href={'#work-colour-' + c.slice(1)} style={{ '--c': c }}><b /><span>{n}</span></a>)}
      </div>
    </section>

    <section className="insta">
      <div className="wrap insta-grid">
        <div>
          <h2 className="h2">Follow the work as it happens</h2>
          <p>Works in progress, half-finished mandalas and new pieces appear on Instagram first.</p>
          <a className="btn light" href={ARTIST.instagram} target="_blank" rel="noopener">Instagram {ARTIST.instagramHandle}</a>
        </div>
        <Newsletter id="n-home" dark />
      </div>
    </section>
  </>
}
const SEARCH_SWATCHES = [['White', '#ecebe6'], ['Grey', '#8a8884'], ['Black', '#1c1b1a'], ['Brown', '#6e4a30'], ['Yellow', '#ecc531'], ['Orange', '#e57f2a'], ['Red', '#c9302c'], ['Pink', '#df6a98'], ['Purple', '#7a4fa6'], ['Navy', '#263a8a'], ['Blue', '#4a9fd6'], ['Teal', '#1f7476'], ['Green', '#6aa83e'], ['Dark green', '#24452e']]

function Scroller({ children }) {
  const ref = useRef(null)
  const go = d => { const el = ref.current; el.scrollBy({ left: d * el.clientWidth * .8, behavior: 'smooth' }) }
  return <div className="scroller">
    <div className="strip" ref={ref} tabIndex={0} aria-label="New arrivals, scroll sideways" onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>{children}</div>
    <div className="strip-ctl"><button type="button" className="circle" onClick={() => go(-1)} aria-label="Previous"><Arrow left /></button><button type="button" className="circle" onClick={() => go(1)} aria-label="Next"><Arrow /></button></div>
  </div>
}

/* ---------- collection ---------- */
// Acrylic sections as picture tiles, so they are easy to find.
function SectionTiles({ current, onPick, links }) {
  return <div className="tiles-wrap">
    <p className="label">Acrylic paintings by subject</p>
    <div className="tiles">{Object.entries(ACRYLIC_CATS).map(([k, n]) => {
      const list = ART.filter(a => a.cat === k), cover = list.find(a => a.st === 'Available') || list[0]
      const inner = <><span className="tile-img"><img src={src(cover.img, true)} alt="" loading="lazy" /></span><span className="tile-t">{n}<em>{list.length} {list.length === 1 ? 'painting' : 'paintings'}</em></span></>
      return links ? <a key={k} className="tile" href={'#work-acrylic-' + k}>{inner}</a>
        : <button key={k} type="button" className="tile" aria-pressed={current === k} onClick={() => onPick(current === k ? '' : k)}>{inner}</button>
    })}</div>
  </div>
}
function Collection({ favs, toggle, preset }) {
  const [m, setM] = useState(preset.m || ''), [cat, setCat] = useState(preset.cat || '')
  const [q, setQ] = useState(''), [av, setAv] = useState(''), [sort, setSort] = useState('new')
  const [colour, setColour] = useState(preset.colour || '')
  const [scale, setScale] = useState(false)
  useEffect(() => { setM(preset.m || ''); setCat(preset.cat || ''); setColour(preset.colour || '') }, [preset.m, preset.cat, preset.colour])
  const list = useMemo(() => {
    let l = ART.filter(a => (!m || a.m === m) && (!cat || a.cat === cat) && (!av || a.st === av) && (!q.trim() || matches(a, q)))
    if (colour) l = l.map(a => [a, colourShare(a, colour)]).filter(([, s]) => s >= 0.05).sort((x, y) => y[1] - x[1]).map(([a]) => a)
    else if (sort === 'new') l = [...l].sort(byNewest)
    else if (sort === 'old') l = [...l].sort(byOldest)
    else if (sort === 'az') l = [...l].sort(byTitle)
    else { const k = a => a.p || (sort === 'lo' ? 1e9 : -1); l = [...l].sort((a, b) => sort === 'lo' ? k(a) - k(b) : k(b) - k(a)) }
    return l
  }, [m, cat, q, av, sort, colour])
  const clear = () => { setM(''); setCat(''); setQ(''); setAv(''); setColour(''); location.hash = 'work' }
  const pickM = v => { setM(v); setCat('') }
  const maxW = hasSizes ? Math.max(...ART.map(a => a.w)) : 1
  const undated = list.filter(a => !a.date).length
  return <section className="wrap section first">
    <h1 className="h1">{cat ? ACRYLIC_CATS[cat] : m ? MEDIA[m].long : 'The Collection'}</h1>
    {m ? <p className="sub">{MEDIA[m].line}</p> : <div className="intro">
      <p className="lead">A collection of art inspired by colour, nature and devotion. From vibrant acrylic landscapes to detailed charcoal portraits of Hindu deities, each piece is created with patience, expression and a love for the art of bringing ideas to life.</p>
      <p>Explore my original works in pencil, charcoal, acrylic and ink. Take a closer look at each piece and discover the stories, details and emotions behind every creation.</p>
    </div>}
    {(!m || m === 'acrylic') && !colour && !q && <SectionTiles current={cat} onPick={k => { setM('acrylic'); setCat(k) }} />}
    <div className="tools">
      <div className="seg" role="group" aria-label="Medium">
        {[['', 'All'], ['pencil', 'Pencil'], ['charcoal', 'Charcoal'], ['acrylic', 'Acrylic'], ['ink', 'Mandala']].map(([v, n]) => <button key={v} type="button" aria-pressed={m === v} onClick={() => pickM(v)}>{n}</button>)}
      </div>
      <label className="search"><span className="sr">Search</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.6" /></svg><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search: Shiva, animals, flowers, temple…" /></label>
      <label className="sel"><span className="sr">Availability</span><select value={av} onChange={e => setAv(e.target.value)}><option value="">Any availability</option><option>Available</option><option>Sold</option><option>Not for sale</option></select></label>
      <label className="sel"><span className="sr">Sort</span><select value={sort} onChange={e => setSort(e.target.value)} disabled={!!colour}><option value="new">Newest first</option><option value="old">Oldest first</option><option value="az">Title, A to Z</option>{hasPrices && <><option value="lo">Price, low to high</option><option value="hi">Price, high to low</option></>}</select></label>
      {hasSizes && <div className="seg" role="group" aria-label="View">
        <button type="button" aria-pressed={!scale} onClick={() => setScale(false)}>Grid</button>
        <button type="button" aria-pressed={scale} onClick={() => setScale(true)}>True scale</button>
      </div>}
    </div>
    <div className="colour-pick" role="group" aria-label="Search by colour">
      <span className="label">By colour</span>
      {SEARCH_SWATCHES.map(([n, c]) => <button key={c} type="button" style={{ '--c': c }} aria-pressed={colour === c} aria-label={n} title={n} onClick={() => setColour(colour === c ? '' : c)}><b /></button>)}
      {colour && <button type="button" className="link" onClick={() => setColour('')}>Clear colour</button>}
    </div>
    <p className="count" aria-live="polite">{list.length === 1 ? '1 artwork' : `${list.length} artworks`}{colour ? `, most ${SEARCH_SWATCHES.find(x => x[1] === colour)[0].toLowerCase()} first` : sort === 'new' || sort === 'old' ? (undated && undated < list.length ? `. ${undated === 1 ? '1 work' : `${undated} works`} without a date ${undated === 1 ? 'is' : 'are'} listed after the dated ones.` : '') : ''}</p>
    {list.length === 0 ? <div className="empty"><p>No artwork matches these filters.</p><button className="btn" type="button" onClick={clear}>Show all artwork</button></div>
      : scale && hasSizes ? <div className="scale">{list.map(a => <a key={a.slug} href={'#art-' + a.slug} className="scale-item" style={{ width: `calc(${a.w / maxW} * var(--unit))` }}><img src={src(a.img, true)} alt={a.t} loading="lazy" style={{ aspectRatio: 1 / ratio(a) }} /><span>{a.t}<br /><em>{size(a)}</em></span></a>)}</div>
        : <div className="grid">{list.map(a => <Work key={a.slug} a={a} favs={favs} toggle={toggle} />)}</div>}
  </section>
}

/* ---------- artwork page ---------- */
function Loupe({ a, img }) {
  const [p, setP] = useState(null)
  const ref = useRef(null)
  const move = e => { const r = ref.current.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; setP(x < 0 || x > 1 || y < 0 || y > 1 ? null : { x, y, px: e.clientX - r.left, py: e.clientY - r.top }) }
  return <div className="loupe-wrap" onPointerLeave={() => setP(null)}>
    <div className="loupe-img" ref={ref} onPointerMove={move}>
      <img key={img} src={src(img)} alt={`${a.t}, ${metaLine(a)}`} style={{ aspectRatio: 1 / ratio(img) }} />
      {p && <div className="loupe" aria-hidden="true" style={{ left: p.px, top: p.py, backgroundImage: `url(${src(img)})`, backgroundPosition: `${p.x * 100}% ${p.y * 100}%` }} />}
    </div>
  </div>
}

function Detail({ slug, favs, toggle }) {
  const a = bySlug(slug)
  const [vi, setVi] = useState(0)
  const [frame, setFrame] = useState(false), [fc, setFc] = useState(FRAMING.colours[0])
  useEffect(() => { setVi(0); setFrame(false); setFc(FRAMING.colours[0]) }, [slug])
  if (!a) return <section className="wrap section first"><div className="empty"><p>That artwork is not in the collection.</p><a className="btn" href="#work">Back to the collection</a></div></section>
  const i = ART.indexOf(a), pv = ART[(i - 1 + ART.length) % ART.length], nx = ART[(i + 1) % ART.length]
  const on = favs.includes(a.slug)
  const view = a.views[vi] || a.views[0]
  const crops = [['The surface', '30% 30%'], ['At the edge', '8% 86%'], ['Where the light falls', '72% 22%']]
  const related = ART.filter(x => x.m === a.m && x.slug !== a.slug).slice(0, 3)
  const n = a.views.length
  const frameLine = a.framed ? ' It is already framed.' : frame ? ` Please frame it before shipping, in a ${fc.toLowerCase()} frame.` : ''
  const enquire = `Hello ${ARTIST.name}, I would like to buy “${a.t}” (${metaLine(a)}).${frameLine} Is it available, and what would delivery to my city cost?`
  const similar = { acrylic: a.cat === 'animals' ? 'Pet or animal painting' : 'Acrylic painting of a place', charcoal: a.t.match(/Sai|Baba|poet/i) ? 'Charcoal portrait' : 'Deity drawing', pencil: 'Pencil portrait', ink: 'Gift or special occasion' }[a.m]
  return <article className="wrap section first">
    <a className="back link" href={'#work-' + a.m}><Arrow left />{MEDIA[a.m].long}</a>
    <div className="detail">
      <div className="detail-art">
        <div className="loupe-box">
          <Loupe a={a} img={view.img} />
          {n > 1 && <><button type="button" className="circle vprev" onClick={() => setVi((vi - 1 + n) % n)} aria-label="Previous photograph"><Arrow left /></button><button type="button" className="circle vnext" onClick={() => setVi((vi + 1) % n)} aria-label="Next photograph"><Arrow /></button><span className="vcount">{vi + 1} / {n}</span></>}
        </div>
        {a.views.length > 1 && <div className="views" role="group" aria-label="Photographs of this artwork">
          {a.views.map((x, k) => <button key={x.img} type="button" aria-pressed={k === vi} onClick={() => setVi(k)}>
            <img src={src(x.img, true)} alt="" style={{ aspectRatio: 1 / ratio(x.img) }} /><span>{x.label}</span>
          </button>)}
        </div>}
        <p className="note">{a.views.length > 1 ? `${a.views.length} photographs. ` : ''}Move over the artwork to look closer.</p>
      </div>
      <div className="detail-info">
        <p className="kicker">{MEDIA[a.m].long}</p>
        <h1 className="h1">{a.t}</h1>
        <p className="meta">{metaLine(a)}</p>
        <p className="row-price big"><span className="price">{priceText(a)}</span><Status a={a} /></p>
        <p className="meta size-line">{size(a) ? `${size(a)} (${(a.w / 2.54).toFixed(1)} × ${(a.h / 2.54).toFixed(1)} in)` : 'Size on request'}{a.framed ? ' · Framed' : ''}</p>
        <p>{a.d}</p>
        {a.framed ? <p className="frame-note"><b>Framed.</b> Ships ready to hang.</p>
          : a.st === 'Available' && <fieldset className="framing">
            <legend>Framing</legend>
            <label className="check"><input type="checkbox" checked={frame} onChange={e => setFrame(e.target.checked)} /><span>Frame it before shipping <em>{FRAMING.price ? `+ ${inr(FRAMING.price)}` : 'extra charge, quoted with your order'}</em></span></label>
            {frame && <div className="frame-colours" role="radiogroup" aria-label="Frame colour">
              {FRAMING.colours.map(c => <label key={c}><input type="radio" name="frame-colour" checked={fc === c} onChange={() => setFc(c)} /><i style={{ '--f': FRAME_HEX[c] || '#999' }} />{c}</label>)}
            </div>}
            {frame && a.p && FRAMING.price ? <p className="meta">Total with frame: {inr(a.p + FRAMING.price)}</p> : null}
          </fieldset>}
        <div className="actions">
          {a.st === 'Available'
            ? <a className="btn primary" href="#personalisations" onClick={() => sessionStorage.setItem('k-enquiry', enquire)}>Enquire to buy</a>
            : <a className="btn primary" href="#personalisations" onClick={() => sessionStorage.setItem('k-similar', similar)}>Ask for a similar piece</a>}
          <button type="button" className="btn" aria-pressed={on} onClick={() => toggle(a.slug)}><Heart on={on} />{on ? 'Saved' : 'Save'}</button>
        </div>
        <table className="spec"><tbody>
          <tr><th scope="row">Medium</th><td>{MEDIA[a.m].name}</td></tr>
          <tr><th scope="row">Materials</th><td>{a.mat}</td></tr>
          <tr><th scope="row">Size</th><td>{a.w ? `${size(a)} (${(a.w / 2.54).toFixed(1)} × ${(a.h / 2.54).toFixed(1)} in)` : <span className="muted">To be added. Ask and I will measure it for you.</span>}</td></tr>
          <tr><th scope="row">Framing</th><td>{a.framed ? 'Framed, ready to hang' : 'Unframed. Can be framed before shipping, in a colour you choose.'}</td></tr>
          <tr><th scope="row">Signed</th><td>{a.date ? `${ARTIST.name}, ${when(a)}` : ARTIST.name}</td></tr>
          <tr><th scope="row">Availability</th><td>{a.st}{a.soldTo ? `, ${a.soldTo.toLowerCase()}` : ''}</td></tr>
          <tr><th scope="row">Price</th><td>{a.st === 'Available' ? (a.p ? `${inr(a.p)}, shipping quoted separately` : 'On request') : a.st}</td></tr>
        </tbody></table>
        <h2 className="h4">Colours in this work</h2>
        <Chart a={a} onPick={c => { location.hash = 'work-colour-' + swatchFor(c).slice(1) }} />
        <p className="note">Measured from the photograph. Tap a colour to find other works that carry it.</p>
      </div>
    </div>
    {a.story && <div className="story-block">
      <h2 className="h2">The story behind it</h2>
      <p className="story big">{a.story}</p>
    </div>}
    <h2 className="h2 crops-h">Close-up details</h2>
    <div className="crops">{crops.map(([c, pos]) => <figure key={c}><div className="crop" role="img" aria-label={`${c}, close-up of ${a.t}`} style={{ backgroundImage: `url(${src(a.img)})`, backgroundPosition: pos }} /><figcaption>{c}</figcaption></figure>)}</div>
    {related.length > 0 && <><h2 className="h2 more-h">More {MEDIA[a.m].name.toLowerCase()}</h2><div className="grid three">{related.map(x => <Work key={x.slug} a={x} favs={favs} toggle={toggle} />)}</div></>}
    <nav className="prevnext" aria-label="Other artworks"><a href={'#art-' + pv.slug}><Arrow left /><span><em>Previous</em>{pv.t}</span></a><a href={'#art-' + nx.slug} className="r"><span><em>Next</em>{nx.t}</span><Arrow /></a></nav>
  </article>
}

/* ---------- about ---------- */
const EVENTS = [
  ['College Art Expo', 'Showcased my original paintings at the college art exhibition, sharing my work with fellow artists and art enthusiasts.'],
  ['Kalarambha 2025', 'Presented and promoted my artwork at a creative exhibition and sales event.'],
  ['Kathaa', 'Hosted art workshops introducing participants to traditional Indian art forms, including Gond, Pichwai and Warli.'],
  ['Urban Clin', 'Organised and conducted an art workshop in collaboration with Student Tribe.'],
  ['Women Leadership Conclave (WLC) 2026', 'Presented my artwork at the conclave, engaging with visitors and showcasing my creative work as part of the event.'],
]
const MEDIUMS = [
  ['Pencil and Graphite', 'For intricate details, delicate shading and realistic sketches.'],
  ['Charcoal', 'For depth, contrast and expressive drawings, especially of Hindu deities.'],
  ['Acrylic', 'For vibrant colours and bringing sceneries, flowers, nature and other subjects to life.'],
  ['Ink and Fine-liner', 'For detailed patterns, mandalas and artwork that requires patience and precision.'],
]
const aimg = (n, s) => `about/${n}${s ? '-s' : ''}.webp`
const aratio = n => { const d = ABOUT_DIMS[n]; return d ? d[0] / d[1] : 1 }
function About() {
  const dated = ART.filter(a => a.date).map(a => +a.date.slice(0, 4))
  return <section className="wrap section first">
    <div className="about">
      <figure className="about-img"><div className="hang"><img src={aimg('khyati')} alt={`${ARTIST.name}, the artist`} style={{ aspectRatio: aratio('khyati') }} /></div></figure>
      <div className="prose">
        <p className="kicker">About the Artist</p>
        <h1 className="h1">{ARTIST.name}</h1>
        <p className="lead">I am an artist who finds inspiration in the beauty of nature, the richness of Indian art and the stories that can be told through a painting. My work ranges from detailed pencil and charcoal sketches, particularly of Hindu deities, to colourful acrylic paintings inspired by landscapes, flowers and the world around me.</p>
        <p>For me, every artwork is an opportunity to bring an idea, emotion or moment to life. Whether it is capturing intricate details through a pencil or creating vibrant scenes with acrylics, I enjoy exploring different ways of expressing myself through art.</p>
        <div className="facts"><p><b>{ART.length}</b>Original artworks</p><p><b>{Math.min(...dated)}</b>Earliest signed artwork</p><p><b>{Object.keys(MEDIA).length}</b>Artistic mediums</p></div>
        <h2 className="h3">The Journey</h2>
        <p>My journey with art began when I was just six years old. What started as a childhood interest gradually grew into a passion that has stayed with me over the years. Drawing became my way of expressing creativity, exploring ideas and bringing the things I admired to life.</p>
        <p>As I grew older, so did my love for art. I began experimenting with different mediums, moving from pencil sketches to charcoal drawings, acrylic paintings and detailed ink work. Each new medium opened up a different way for me to express myself.</p>
        <p>One of my earliest signed artworks, <a href="#art-vishwaroopa">Vishwaroopa</a>, dates back to October 2021. Since then, I have continued to develop my style, explore new subjects and challenge myself with more detailed and expressive pieces.</p>
        <p>Today, art is more than just a hobby for me. It is something I love creating, sharing and connecting with people through. From exhibiting my paintings at events to conducting art workshops, every experience has made this journey even more meaningful.</p>
        <p>And this is still a journey I look forward to growing with every new creation.</p>
        <h2 className="h3">My Favourite Mediums</h2>
        <p>Each medium allows me to express something different.</p>
        <dl className="mediums">{MEDIUMS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        <h2 className="h3">What Inspires Me</h2>
        <p>I find inspiration in the world around me and in the subjects that hold meaning for me. The beauty of nature, colourful landscapes, flowers, animals and peaceful scenery often find their way onto my canvases.</p>
        <p>I am equally drawn to Hindu mythology and devotional art, where intricate details and expressions allow me to explore my creativity in a different way.</p>
        <p>For me, art is about noticing the little details, finding beauty in different forms and turning inspiration into something that can be shared with others.</p>
        <blockquote>Every artwork begins with an idea, but comes to life through patience, passion and imagination.</blockquote>
      </div>
    </div>
    <div className="events">
      <h2 className="h2">Exhibitions, Workshops and Achievements</h2>
      <p className="lead narrow">Being involved in art events has allowed me to share my work, connect with other art enthusiasts and introduce more people to different art forms.</p>
      <ol className="timeline">{EVENTS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
      <div className="stall">{[1, 2, 3, 4].map(i => <div key={i} className="hang"><img src={aimg('stall-' + i, true)} srcSet={`${aimg('stall-' + i, true)} 640w, ${aimg('stall-' + i)} 1600w`} sizes="(max-width: 700px) 90vw, 45vw" alt="Khyati’s artwork on display at an exhibition stall" loading="lazy" style={{ aspectRatio: aratio('stall-' + i) }} /></div>)}</div>
    </div>
  </section>
}

/* ---------- process ---------- */
// Real progress photographs (src/process.json, made from the artist's dated photos).
const dayName = d => { const [y, m, dd] = d.split('-'); return `${+dd} ${MONTHS[+m - 1]} ${y}` }
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5) + 1
function Progress({ slug, children }) {
  const a = bySlug(slug), steps = PROC.steps[slug]
  const [i, setI] = useState(0), [playing, setPlaying] = useState(false)
  const strip = useRef(null)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setI(f => { if (f >= steps.length - 1) { setPlaying(false); return f } return f + 1 }), 900)
    return () => clearInterval(t)
  }, [playing, steps.length])
  // Load every photo up front so the time-lapse never waits for one.
  useEffect(() => { steps.forEach(x => { const im = new Image(); im.src = `process/${x.img}.webp` }) }, [steps])
  // Keep the current thumbnail in view by scrolling the strip only (never the page).
  useEffect(() => { const el = strip.current, b = el?.children[i]; if (b) el.scrollTo({ left: b.offsetLeft - el.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }) }, [i])
  const play = () => { if (i >= steps.length - 1) setI(0); setPlaying(p => !p) }
  const first = steps[0].date, last = steps[steps.length - 1].date, s = steps[i]
  return <section className="progress">
    <div className="progress-head">
      <div>
        <h2 className="h2"><a href={'#art-' + slug}>{a.t}</a></h2>
        <p className="meta">{MEDIA[a.m].long}. {steps.length} photographs taken over {daysBetween(first, last)} days, {dayName(first)} to {dayName(last)}.</p>
      </div>
      <a className="link" href={'#art-' + slug}>See the finished drawing<Arrow /></a>
    </div>
    <div className={'progress-body' + (children ? ' with-video' : '')}>
      <div>
        <div className="progress-frame">{steps.map((x, k) => <img key={x.img} src={`process/${x.img}.webp`} alt={k === i ? `${a.t} in progress, ${dayName(x.date)}` : ''} aria-hidden={k !== i} className={k === i ? 'on' : ''} loading={k < 2 ? 'eager' : 'lazy'} />)}</div>
        <div className="progress-ctl">
          <button type="button" className="btn primary" onClick={play}>{playing ? 'Pause' : i === steps.length - 1 ? 'Replay' : 'Play time-lapse'}</button>
          <p className="progress-when"><b>Day {daysBetween(first, s.date)}</b> {dayName(s.date)}<span>Photo {i + 1} of {steps.length}</span></p>
        </div>
        <label className="range"><span className="sr">Move through the photographs</span><input type="range" min="0" max={steps.length - 1} value={i} onChange={e => { setPlaying(false); setI(+e.target.value) }} /></label>
        <div className="progress-strip" ref={strip}>{steps.map((x, k) => <button key={x.img} type="button" aria-pressed={k === i} aria-label={`Photo ${k + 1}, ${dayName(x.date)}`} onClick={() => { setPlaying(false); setI(k) }}><img src={`process/${x.img}-s.webp`} alt="" loading="lazy" /></button>)}</div>
      </div>
      {children}
    </div>
  </section>
}
function Process() {
  const order = Object.keys(PROC.steps).sort((x, y) => PROC.steps[y][0].date.localeCompare(PROC.steps[x][0].date))
  return <>
    <section className="wrap section first">
      <h1 className="h1">Behind the Art</h1>
      <p className="lead narrow">Every artwork has a story that begins long before the final piece comes together. From the first pencil strokes and rough outlines to layers of charcoal, delicate details and the final touches of colour, this is where you get a glimpse into my creative process.</p>
      <p className="narrow">Explore the little moments behind each creation — the ideas, experiments, techniques and hours of patience that go into bringing my artwork to life. Because sometimes, the beauty of a piece lies just as much in the journey of creating it as in the finished artwork.</p>
    </section>
    {order.map(slug => <div className="wrap" key={slug}>
      <Progress slug={slug}>{slug === 'ram-lalla' && <figure className="tl-video">
        <video src="process/ram-lalla-timelapse.mp4" poster="process/ram-lalla-timelapse.webp" controls playsInline preload="none" />
        <figcaption>The time-lapse video, from grid to finished drawing</figcaption>
      </figure>}</Progress>
    </div>)}
  </>
}

/* ---------- reviews, journal, faq, contact ---------- */
const KINDS = ['Commissioned portrait', 'Commissioned piece', 'Bought from the collection']
function ReviewList({ list }) {
  return <ul className="reviews">{list.map((r, i) => { const a = r.slug && bySlug(r.slug); return <li key={i} className={r.photo ? 'has-photo' : ''}>
    {r.photo && <figure className="review-photo"><img src={`reviews/${r.photo}.webp`} alt={`${r.name} with ${a ? a.t : 'their artwork'}`} loading="lazy" /></figure>}
    <p className="kind">{r.kind}</p>
    <blockquote>{r.text}</blockquote>
    <div className="by">{a && <a href={'#art-' + a.slug} className="mount mini"><img src={src(a.img, true)} alt={a.t} loading="lazy" /></a>}<p><b>{r.name}</b>{r.place}{a && <><br /><a className="meta" href={'#art-' + a.slug}>{a.t}</a></>}</p></div>
  </li> })}</ul>
}
function Reviews() {
  const real = REVIEWS.filter(r => !r.sample), all = real.length ? real : REVIEWS
  const [k, setK] = useState('')
  const list = all.filter(r => !k || r.kind === k)
  const photos = all.filter(r => r.photo)
  const share = `Hello ${ARTIST.name}, I would like to share a few words about my artwork: `
  return <>
    <section className="wrap section first reviews-top">
      <div>
        <h1 className="h1">Reviews and Testimonials</h1>
        <p className="lead">Every artwork finds a special place with someone, and knowing that my creations become a part of their lives makes the journey even more meaningful.</p>
        <p>Here, I share kind words, feedback and moments from people who have welcomed my artwork into their homes or trusted me with a custom creation. Each experience means a lot to me and inspires me to keep creating.</p>
      </div>
      <div className="review-stats">
        <p><b>{ART.filter(a => a.st === 'Sold').length}</b>Artworks now in other homes</p>
        <p><b>{EVENTS.length}</b>Exhibitions and workshops</p>
      </div>
    </section>
    {photos.length > 0 && <section className="wrap"><h2 className="h3">With their artwork</h2><div className="review-photos">{photos.map((r, i) => <figure key={i}><img src={`reviews/${r.photo}.webp`} alt={`${r.name} with their artwork`} loading="lazy" /><figcaption>{r.name}, {r.place}</figcaption></figure>)}</div></section>}
    <section className="wrap section">
      {!real.length && <p className="note sample-note">The three cards below are placeholders showing how reviews will look. They will be replaced with real words and photos from buyers.</p>}
      <div className="subseg" role="group" aria-label="Kind of review">
        {[['', 'All'], ...KINDS.map(x => [x, x])].map(([v, n]) => <button key={v} type="button" aria-pressed={k === v} onClick={() => setK(v)}>{n}<span>{all.filter(r => !v || r.kind === v).length}</span></button>)}
      </div>
      {list.length ? <ul className="rcards">{list.map((r, i) => { const a = r.slug && bySlug(r.slug); return <li key={i} className={r.sample ? 'sample' : ''}>
        {r.photo ? <img className="rc-img" src={`reviews/${r.photo}.webp`} alt={`${r.name} with ${a ? a.t : 'their artwork'}`} loading="lazy" />
          : a && <a href={'#art-' + a.slug} className="rc-art"><img src={src(a.img, true)} alt={a.t} loading="lazy" /></a>}
        <div className="rc-body">
          <p className="kind">{r.kind}</p>
          <blockquote>{r.text}</blockquote>
          <p className="rc-by"><b>{r.name}</b>{r.place}{a && <> · <a href={'#art-' + a.slug}>{a.t}</a></>}</p>
        </div>
      </li> })}</ul> : <p className="note">No reviews of this kind yet.</p>}
    </section>
    <section className="wrap section">
      <div className="share-box">
        <div><h2 className="h3">Have one of my artworks?</h2><p>I would love to hear how it is doing in its new home. Send a few words and, if you like, a photo of you with it.</p></div>
        <div className="actions"><a className="btn primary" href={`https://wa.me/${ARTIST.whatsapp}?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener">Share on WhatsApp</a><a className="btn" href={`mailto:${ARTIST.email}?subject=${encodeURIComponent('A review of my artwork')}`}>Send by email</a></div>
      </div>
    </section>
  </>
}
function Journal() {
  return <section className="wrap section first">
    <h1 className="h1">Journal</h1>
    <p className="lead narrow">A collection of thoughts, inspirations and stories from my artistic journey. From exploring the nuances of different techniques and experimenting with various mediums to sharing the inspiration and meaning behind my creations.</p>
    <p className="narrow">An intimate glimpse into the creative process, the ideas that take shape in the studio and the little details that make each artwork unique.</p>
    <p className="note">Draft notes written from the artworks. Edit them in your own words before publishing.</p>
    <div className="posts">{POSTS.map(p => { const a = bySlug(p.art); return <article key={p.slug} className="post" id={p.slug}>
      <a href={'#art-' + a.slug} className="mount"><img src={src(a.img, true)} alt={a.t} loading="lazy" /></a>
      <div><p className="meta"><time>{p.date}</time></p><h2 className="h3">{p.t}</h2><p className="lead">{p.x}</p>
        <details><summary>Read the full note</summary>{p.body.map(b => <p key={b.slice(0, 20)}>{b}</p>)}<a className="link" href={'#art-' + a.slug}>See {a.t}<Arrow /></a></details></div>
    </article> })}</div>
  </section>
}
function Faq() {
  return <section className="wrap section first narrow-wrap">
    <h1 className="h1">Questions</h1>
    <p className="lead">Buying, custom pieces, delivery and payments.</p>
    <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    <p>Something else? <a href="#personalisations">Send a message</a>.</p>
  </section>
}
const CUSTOM = ['Pencil portrait', 'Charcoal portrait', 'Deity drawing', 'Pet or animal painting', 'Acrylic painting of a place', 'Mandala artwork', 'Gift or special occasion']
const TOPICS = ['Buying an artwork from the collection', ...CUSTOM, 'Workshop', 'Business or collaboration', 'Something else']
function Contact() {
  const [f, setF] = useState(() => {
    const m = sessionStorage.getItem('k-enquiry'), similar = sessionStorage.getItem('k-similar')
    return { name: '', contact: '', type: m ? TOPICS[0] : similar ? similar : CUSTOM[0], size: 'A4 (21 × 29.7 cm)', budget: '₹5,000 – ₹10,000', date: '', msg: m || '', frame: m && /frame it before shipping|in a [a-z ]+ frame/i.test(m) ? 'yes' : 'no', fc: FRAMING.colours[0] }
  })
  useEffect(() => { sessionStorage.removeItem('k-enquiry'); sessionStorage.removeItem('k-similar') }, [])
  const [photo, setPhoto] = useState(null), [err, setErr] = useState(''), [ready, setReady] = useState('')
  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo])
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const custom = CUSTOM.includes(f.type)
  const canFrame = custom || f.type === TOPICS[0]
  const submit = e => {
    e.preventDefault()
    if (!f.name.trim() || !f.contact.trim()) { setErr('Add your name and an email address or phone number so I can reply.'); return }
    if (!custom && !f.msg.trim()) { setErr('Add a short message so I know how to help.'); return }
    setErr('')
    const lines = [`Enquiry: ${f.type}`, `Name: ${f.name}`, `Contact: ${f.contact}`]
    if (custom) lines.push(`Preferred size: ${f.size}`, `Budget: ${f.budget}`, `Needed by: ${f.date || 'Flexible'}`, `Reference photo: ${photo ? photo.name + ' (attach it when you send)' : 'Will send separately'}`)
    if (canFrame) lines.push(`Framing: ${f.frame === 'yes' ? `Yes, ${f.fc.toLowerCase()} frame${FRAMING.price ? ` (+${inr(FRAMING.price)})` : ''}` : 'No frame'}`)
    lines.push('', f.msg.trim() || 'No extra details yet.')
    setReady(lines.join('\n'))
  }
  return <section className="wrap section first">
    <h1 className="h1">Commission a Personalised Artwork</h1>
    <div className="intro">
      <p className="lead">Some moments, memories and inspirations deserve to be captured in a way that is uniquely yours.</p>
      <p>Whether you are looking for a detailed portrait, a devotional painting of a beloved deity, a cherished pet portrait or an original piece inspired by your imagination, I would love to bring your vision to life.</p>
      <p><b>Have an idea in mind? I'd love to hear from you.</b></p>
      <p>Fill out the commission enquiry form with your requirements, preferred medium and any reference images. I'll get in touch within two working days to discuss your idea and take it forward.</p>
      <p className="sign">Let's create something meaningful, just for you.</p>
    </div>
    <ul className="channels">
      <li><a href={ARTIST.instagram} target="_blank" rel="noopener"><b>Instagram</b><span>{ARTIST.instagramHandle}</span></a></li>
      <li><a href={`mailto:${ARTIST.email}`}><b>Email</b><span>{ARTIST.email}</span></a></li>
      <li><a href={`https://wa.me/${ARTIST.whatsapp}`} target="_blank" rel="noopener"><b>WhatsApp</b><span>{ARTIST.whatsappShow}</span></a></li>
    </ul>
    <div className="form-wrap">
      <h2 className="h2">Commission enquiry form</h2>
      {ready ? <Prepared text={ready} subject={`Enquiry: ${f.type}`} onReset={() => setReady('')} /> :
        <form className="form" onSubmit={submit} noValidate>
          <p className="field"><label htmlFor="k-name">Your name</label><input id="k-name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!err && !f.name.trim()} /></p>
          <p className="field"><label htmlFor="k-contact">Email or phone number</label><input id="k-contact" autoComplete="email" value={f.contact} onChange={set('contact')} aria-invalid={!!err && !f.contact.trim()} /></p>
          <p className="field full"><label htmlFor="k-type">What would you like?</label><select id="k-type" value={f.type} onChange={set('type')}>
            <optgroup label="A piece made for you">{CUSTOM.map(t => <option key={t}>{t}</option>)}</optgroup>
            <optgroup label="Other">{TOPICS.filter(t => !CUSTOM.includes(t)).map(t => <option key={t}>{t}</option>)}</optgroup>
          </select></p>
          {custom && <>
            <p className="field"><label htmlFor="k-size">Preferred dimensions</label><select id="k-size" value={f.size} onChange={set('size')}><option>A4 (21 × 29.7 cm)</option><option>A3 (29.7 × 42 cm)</option><option>A2 (42 × 59.4 cm)</option><option>12 × 16 in canvas</option><option>18 × 24 in canvas</option><option>24 × 30 in canvas</option><option>Not sure yet</option></select></p>
            <p className="field"><label htmlFor="k-budget">Budget</label><select id="k-budget" value={f.budget} onChange={set('budget')}><option>Under ₹5,000</option><option>₹5,000 – ₹10,000</option><option>₹10,000 – ₹20,000</option><option>₹20,000 – ₹40,000</option><option>Above ₹40,000</option></select></p>
            <p className="field"><label htmlFor="k-date">Needed by <span className="opt">optional</span></label><input id="k-date" type="date" value={f.date} onChange={set('date')} /></p>
            <div className="field full">
              <label htmlFor="k-photo">Reference photograph</label>
              <label className="drop" htmlFor="k-photo">
                {photo ? <><img src={photo.url} alt="Your reference photograph" /><span>{photo.name}<br /><em>Choose another file to replace it</em></span></> : <span>Choose a photo of the person, deity, pet or place<br /><em>JPEG or PNG, sharp and in daylight</em></span>}
              </label>
              <input id="k-photo" className="sr" type="file" accept="image/*" onChange={e => { const file = e.target.files[0]; if (file) setPhoto({ name: file.name, url: URL.createObjectURL(file) }) }} />
            </div>
          </>}
          {canFrame && <fieldset className="field full framing">
            <legend>Framing</legend>
            <label className="check"><input type="checkbox" checked={f.frame === 'yes'} onChange={e => setF({ ...f, frame: e.target.checked ? 'yes' : 'no' })} /><span>Frame it before shipping <em>{FRAMING.price ? `+ ${inr(FRAMING.price)}` : 'Extra charge, quoted with your order'}</em></span></label>
            {f.frame === 'yes' && <div className="frame-colours" role="radiogroup" aria-label="Frame colour">
              {FRAMING.colours.map(c => <label key={c}><input type="radio" name="form-frame-colour" checked={f.fc === c} onChange={() => setF({ ...f, fc: c })} /><i style={{ '--f': FRAME_HEX[c] || '#999' }} />{c}</label>)}
            </div>}
          </fieldset>}
          <p className="field full"><label htmlFor="k-msg">{custom ? <>Tell me about it <span className="opt">optional</span></> : 'Your message'}</label><textarea id="k-msg" rows="5" value={f.msg} onChange={set('msg')} placeholder={custom ? 'Who or what it is, the occasion, background, framing and frame colour, your city' : ''} /></p>
          <div className="full"><button className="btn primary">Prepare my enquiry</button>{err && <p className="error" role="alert">{err}</p>}</div>
        </form>}
    </div>
  </section>
}
function ListPage({ title, lead, list, favs, toggle, empty }) {
  return <section className="wrap section first">
    <h1 className="h1">{title}</h1><p className="lead narrow">{lead}</p>
    {list.length ? <div className="grid">{list.map(a => <Work key={a.slug} a={a} favs={favs} toggle={toggle} />)}</div> : empty}
  </section>
}
/* ---------- app ---------- */
export default function App() {
  const h = useHash()
  const [favs, setFavs] = useStored('k-favs', [])
  const toggle = useCallback(s => setFavs(f => f.includes(s) ? f.filter(x => x !== s) : [...f, s]), [setFavs])
  const [msg, setMsg] = useState('')
  const toggleAnnounce = s => { toggle(s); setMsg(favs.includes(s) ? `${bySlug(s).t} removed from saved` : `${bySlug(s).t} saved`) }
  let view = h, page
  const P = { favs, toggle: toggleAnnounce }
  if (h.startsWith('art-')) { view = 'work'; page = <Detail slug={h.slice(4)} {...P} /> }
  else if (h.startsWith('work')) {
    view = 'work'
    const rest = h.slice(5), sub = rest.startsWith('acrylic-') ? rest.slice(8) : ''
    const preset = rest.startsWith('colour-') ? { colour: '#' + rest.slice(7) } : ACRYLIC_CATS[sub] ? { m: 'acrylic', cat: sub } : MEDIA[rest] ? { m: rest } : {}
    page = <Collection {...P} preset={preset} />
  }
  else page = ({
    about: <About />, process: <Process />,
    reviews: <Reviews />,
    journal: <Journal />, faq: <Faq />, personalisations: <Contact />, contact: <Contact />,
    sold: <ListPage title="Sold collection" lead="Works now living in other homes. Ask for a similar piece on the Personalisations page." list={ART.filter(a => a.st === 'Sold')} {...P} empty={<div className="empty"><p>Nothing is marked as sold yet. When a piece sells, set its availability to Sold in src/data.js and it will move here.</p><a className="btn" href="#work">Browse the collection</a></div>} />,
    saved: <ListPage title="Saved artworks" lead="Your shortlist, kept in this browser." list={ART.filter(a => favs.includes(a.slug))} {...P} empty={<div className="empty"><p>Nothing saved yet. Tap the heart on any artwork to keep it here.</p><a className="btn primary" href="#work">Browse the collection</a></div>} />,
  })[h] || (view = 'home', <Home {...P} />)
  if (h === 'contact') view = 'personalisations'
  useEffect(() => { document.title = h.startsWith('art-') ? `${bySlug(h.slice(4))?.t ?? 'Artwork'}, ${ARTIST.name}` : `K: drawings and paintings by ${ARTIST.name}` }, [h])
  // Visitor counts (goatcounter.com): one count per page, so each artwork's views show up separately.
  useEffect(() => {
    if (!ARTIST.goatcounter || /^(localhost|127\.)/.test(location.hostname)) return
    if (!window.goatcounter) {
      window.goatcounter = { no_onload: true }
      const el = document.createElement('script')
      el.async = true; el.src = 'https://gc.zgo.at/count.js'; el.dataset.goatcounter = `https://${ARTIST.goatcounter}.goatcounter.com/count`
      document.head.appendChild(el)
    }
    const send = () => window.goatcounter.count({ path: '/' + h, title: document.title })
    if (window.goatcounter.count) { send(); return }
    const t = setInterval(() => { if (window.goatcounter.count) { clearInterval(t); send() } }, 300)
    return () => clearInterval(t)
  }, [h])
  return <>
    <button type="button" className="skip" onClick={() => { const m = document.getElementById('main'); m.focus(); m.scrollIntoView() }}>Skip to content</button>
    <Header view={view} favs={favs} />
    <main id="main" tabIndex={-1} key={h}>{page}</main>
    <Footer />
    <p className="sr" aria-live="polite">{msg}</p>
  </>
}
