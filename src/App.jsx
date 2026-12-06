import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { ART, ARTIST, MEDIA, REVIEWS, POSTS, FAQ } from './data.js'
import PAL from './palettes.json'
import DIMS from './dims.json'

/* ---------- helpers ---------- */
const inr = n => '₹' + n.toLocaleString('en-IN')
ART.forEach(a => { a.img = a.views[0].img })
const bySlug = s => ART.find(a => a.slug === s)
const newest = [...ART].sort((a, b) => (b.date || '0').localeCompare(a.date || '0'))
const ratio = a => { const d = DIMS[a.img || a]; return d ? d[1] / d[0] : 1 }
const src = (img, s) => `art/${img}${s ? '-s' : ''}.webp`
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const when = a => a.date ? `${MONTHS[+a.date.slice(5, 7) - 1]} ${a.date.slice(0, 4)}` : ''
const size = a => a.w ? `${a.w} × ${a.h} cm` : ''
const metaLine = a => [`${MEDIA[a.m].name} on ${MEDIA[a.m].support}`, size(a), a.date?.slice(0, 4)].filter(Boolean).join(', ')
const priceText = a => a.st === 'Available' ? (a.p ? inr(a.p) : 'Price on request') : a.st
const hasSizes = ART.every(a => a.w)
const hasPrices = ART.some(a => a.p)
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const dist = (x, y) => { const a = hexRgb(x), b = hexRgb(y); return Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.2, a[2] - b[2]) }
const colourScore = (a, hex) => Math.min(...(PAL[a.img] || []).map(s => dist(s.hex, hex) - s.share * 60))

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
  const on = favs.includes(a.slug)
  return <article className="work">
    <a href={'#art-' + a.slug} className="mount">
      <img src={src(a.img, true)} srcSet={`${src(a.img, true)} 640w, ${src(a.img)} 1600w`} sizes={sizes} alt={`${a.t}, ${MEDIA[a.m].name.toLowerCase()}`} loading="lazy" style={{ aspectRatio: 1 / ratio(a) }} />
    </a>
    <div className="cap">
      <div><h3><a href={'#art-' + a.slug}>{a.t}</a></h3><p className="meta">{metaLine(a)}</p></div>
      <button type="button" className={'fav' + (on ? ' on' : '')} aria-pressed={on} aria-label={(on ? 'Remove ' : 'Save ') + a.t} onClick={() => toggle(a.slug)}><Heart on={on} /></button>
    </div>
    <p className="row-price"><span className="price">{a.st === 'Available' && a.p ? inr(a.p) : ''}</span>{a.views.length > 1 && <span className="views-n">{a.views.length} views</span>}<Status a={a} /></p>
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
const NAV = [['work', 'Collection'], ['about', 'About'], ['process', 'Behind the art'], ['journal', 'Journal'], ['contact', 'Contact']]
function Header({ view, favs, theme, setTheme }) {
  const day = theme === 'light'
  return <header className="top">
    <p className="preview-bar">Preview: sizes, prices, reviews and contact details are placeholders until confirmed.</p>
    <div className="bar">
      <a href="#home" className="brand" aria-label="K, home"><span className="k">K</span><span className="brand-sub">{ARTIST.tagline}</span></a>
      <nav aria-label="Main">{NAV.map(([h, n]) => <a key={h} href={'#' + h} aria-current={view === h ? 'page' : undefined}>{n}</a>)}</nav>
      <button type="button" className="lamp" aria-pressed={day} onClick={() => setTheme(day ? 'dark' : 'light')} title={day ? 'Switch to the evening gallery' : 'Switch to daylight'}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{day ? <><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" strokeWidth="1.6" /></> : <path d="M12 3c2 3.2 4.6 5.6 4.6 9.2A4.6 4.6 0 0 1 12 16.8a4.6 4.6 0 0 1-4.6-4.6C7.4 8.6 10 6.2 12 3zM6 19.5h12M8.5 21.5h7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />}</svg>
        <span>{day ? 'Daylight' : 'Lamplight'}</span>
      </button>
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
      <div><h4>Collection</h4><a href="#work">All artwork</a><a href="#work-pencil">Pencil sketches</a><a href="#work-charcoal">Charcoal art</a><a href="#work-acrylic">Acrylic paintings</a><a href="#work-ink">Mandala and ink</a><a href="#sold">Sold collection</a><a href="#saved">Saved</a></div>
      <div><h4>Studio</h4><a href="#about">About</a><a href="#process">Behind the art</a><a href="#journal">Journal</a><a href="#reviews">Reviews</a></div>
      <div><h4>Contact</h4><a href="#faq">Questions</a><a href="#contact">Contact</a><a href={ARTIST.instagram} target="_blank" rel="noopener">Instagram</a><a href={`https://wa.me/${ARTIST.whatsapp}`} target="_blank" rel="noopener">WhatsApp</a></div>
    </div>
    <p className="wrap fine">© 2026 {ARTIST.name}. All artworks and photographs on this site are the artist’s own. Please do not reproduce them without permission.</p>
  </footer>
}

/* ---------- home ---------- */
function Home({ favs, toggle }) {
  const month = ART.find(a => a.month)
  const latest = newest.find(a => !a.month)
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
    </section>

    <section className="latest">
      <div className="wrap latest-grid">
        <a href={'#art-' + latest.slug} className="hang"><img src={src(latest.img)} alt={latest.t} loading="lazy" style={{ aspectRatio: 1 / ratio(latest) }} /></a>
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

    <section className="wrap section">
      <div className="head-row"><h2 className="h2">Find a piece by its colours</h2><a className="link" href="#work">Open the colour search<Arrow /></a></div>
      <p className="sub">Every artwork’s palette is measured from its photograph. Pick a colour to see the works that carry it.</p>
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
const SEARCH_SWATCHES = [['Paper white', '#e4e2dc'], ['Graphite', '#7a7874'], ['Charcoal', '#1e1d1c'], ['Earth', '#6a4630'], ['Marigold', '#e0a12e'], ['Rose', '#d2557e'], ['Violet', '#6d4f9e'], ['Indigo', '#283a8c'], ['Sky', '#4a9fd6'], ['Teal', '#1f6f73'], ['Leaf', '#5f9e3c'], ['Forest', '#24452e']]

function Scroller({ children }) {
  const ref = useRef(null)
  const go = d => { const el = ref.current; el.scrollBy({ left: d * el.clientWidth * .8, behavior: 'smooth' }) }
  return <div className="scroller">
    <div className="strip" ref={ref} tabIndex={0} aria-label="New arrivals, scroll sideways" onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>{children}</div>
    <div className="strip-ctl"><button type="button" className="circle" onClick={() => go(-1)} aria-label="Previous"><Arrow left /></button><button type="button" className="circle" onClick={() => go(1)} aria-label="Next"><Arrow /></button></div>
  </div>
}

/* ---------- collection ---------- */
function Collection({ favs, toggle, preset }) {
  const [m, setM] = useState(preset.m || '')
  const [q, setQ] = useState(''), [av, setAv] = useState(''), [sort, setSort] = useState('new')
  const [colour, setColour] = useState(preset.colour || '')
  const [scale, setScale] = useState(false)
  useEffect(() => { setM(preset.m || ''); setColour(preset.colour || '') }, [preset.m, preset.colour])
  const list = useMemo(() => {
    let l = ART.filter(a => (!m || a.m === m) && (!av || a.st === av) && (!q || `${a.t} ${a.d} ${a.mat} ${MEDIA[a.m].name}`.toLowerCase().includes(q.toLowerCase())))
    if (colour) l = l.map(a => [a, colourScore(a, colour)]).filter(([, s]) => s < 70).sort((x, y) => x[1] - y[1]).map(([a]) => a)
    else if (sort === 'new') l = [...l].sort((a, b) => (b.date || '0').localeCompare(a.date || '0'))
    else if (sort === 'az') l = [...l].sort((a, b) => a.t.localeCompare(b.t))
    else { const k = a => a.p || (sort === 'lo' ? 1e9 : -1); l = [...l].sort((a, b) => sort === 'lo' ? k(a) - k(b) : k(b) - k(a)) }
    return l
  }, [m, q, av, sort, colour])
  const clear = () => { setM(''); setQ(''); setAv(''); setColour(''); location.hash = 'work' }
  const maxW = hasSizes ? Math.max(...ART.map(a => a.w)) : 1
  return <section className="wrap section first">
    <h1 className="h1">{m ? MEDIA[m].long : 'The collection'}</h1>
    <p className="sub">{ART.length} original works in pencil, charcoal, acrylic and ink. Open any piece to see it larger, look closer, and switch between photographs.</p>
    <div className="tools">
      <div className="seg" role="group" aria-label="Medium">
        {[['', 'All'], ['pencil', 'Pencil'], ['charcoal', 'Charcoal'], ['acrylic', 'Acrylic'], ['ink', 'Mandala']].map(([v, n]) => <button key={v} type="button" aria-pressed={m === v} onClick={() => setM(v)}>{n}</button>)}
      </div>
      <label className="search"><span className="sr">Search</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.6" /></svg><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search: Shiva, horse, flowers, temple…" /></label>
      <label className="sel"><span className="sr">Availability</span><select value={av} onChange={e => setAv(e.target.value)}><option value="">Any availability</option><option>Available</option><option>Sold</option><option>Not for sale</option></select></label>
      <label className="sel"><span className="sr">Sort</span><select value={sort} onChange={e => setSort(e.target.value)} disabled={!!colour}><option value="new">Newest first</option><option value="az">Title, A to Z</option>{hasPrices && <><option value="lo">Price, low to high</option><option value="hi">Price, high to low</option></>}</select></label>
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
    <p className="count" aria-live="polite">{list.length === 1 ? '1 artwork' : `${list.length} artworks`}{colour ? ', closest colour match first' : ''}</p>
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
  useEffect(() => setVi(0), [slug])
  if (!a) return <section className="wrap section first"><div className="empty"><p>That artwork is not in the collection.</p><a className="btn" href="#work">Back to the collection</a></div></section>
  const i = ART.indexOf(a), pv = ART[(i - 1 + ART.length) % ART.length], nx = ART[(i + 1) % ART.length]
  const on = favs.includes(a.slug)
  const view = a.views[vi] || a.views[0]
  const crops = [['The surface', '30% 30%'], ['At the edge', '8% 86%'], ['Where the light falls', '72% 22%']]
  const related = ART.filter(x => x.m === a.m && x.slug !== a.slug).slice(0, 3)
  const enquire = `Hello ${ARTIST.name}, I would like to buy “${a.t}” (${metaLine(a)}). Is it available, what is the size and price, and what would delivery to my city cost?`
  const similar = { acrylic: 'Acrylic painting of a place', charcoal: a.t.match(/Sai|Baba|poet/i) ? 'Charcoal portrait' : 'Deity drawing', pencil: 'Pencil portrait', ink: 'Gift or special occasion' }[a.m]
  return <article className="wrap section first">
    <a className="back link" href={'#work-' + a.m}><Arrow left />{MEDIA[a.m].long}</a>
    <div className="detail">
      <div className="detail-art">
        <Loupe a={a} img={view.img} />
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
        <p>{a.d}</p>
        <div className="actions">
          {a.st === 'Available'
            ? <a className="btn primary" href="#contact" onClick={() => sessionStorage.setItem('k-enquiry', enquire)}>Enquire to buy</a>
            : <a className="btn primary" href="#contact" onClick={() => sessionStorage.setItem('k-similar', similar)}>Ask for a similar piece</a>}
          <button type="button" className="btn" aria-pressed={on} onClick={() => toggle(a.slug)}><Heart on={on} />{on ? 'Saved' : 'Save'}</button>
        </div>
        <table className="spec"><tbody>
          <tr><th scope="row">Medium</th><td>{MEDIA[a.m].name}</td></tr>
          <tr><th scope="row">Materials</th><td>{a.mat}</td></tr>
          <tr><th scope="row">Size</th><td>{a.w ? `${size(a)} (${(a.w / 2.54).toFixed(1)} × ${(a.h / 2.54).toFixed(1)} in)` : <span className="muted">To be added. Ask and I will measure it for you.</span>}</td></tr>
          <tr><th scope="row">Signed</th><td>{a.date ? `${ARTIST.name}, ${when(a)}` : ARTIST.name}</td></tr>
          <tr><th scope="row">Availability</th><td>{a.st}{a.soldTo ? `, ${a.soldTo.toLowerCase()}` : ''}</td></tr>
          <tr><th scope="row">Price</th><td>{a.st === 'Available' ? (a.p ? `${inr(a.p)}, shipping quoted separately` : 'On request') : a.st}</td></tr>
        </tbody></table>
        <h2 className="h4">Colours in this work</h2>
        <Chart a={a} onPick={c => { location.hash = 'work-colour-' + c.slice(1) }} />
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
function About() {
  const dated = ART.filter(a => a.date).map(a => +a.date.slice(0, 4))
  return <section className="wrap section first">
    <div className="about">
      <figure className="about-img"><div className="hang"><img src={src('bouquet')} alt="A finished acrylic bouquet on the work table with brushes and paint tubes" style={{ aspectRatio: 1 / ratio('bouquet') }} /></div><figcaption className="credit">The work table. Swap this for a photograph of yourself.</figcaption></figure>
      <div className="prose">
        <p className="kicker">About the artist</p>
        <h1 className="h1">{ARTIST.name}</h1>
        <p className="lead">I draw gods out of the dark and paint the living world in colour. Charcoal and pencil for temples, deities and faces; acrylic for forests, rivers, flowers and animals; fine-liner for mandalas that take weeks to fill.</p>
        <div className="facts"><p><b>{ART.length}</b>Works on this site</p><p><b>{Math.min(...dated)}</b>Earliest signed piece here</p><p><b>4</b>Mediums</p></div>
        <p className="note">The text below is a starting draft written from the artworks. Rewrite it in your own words.</p>
        <h2 className="h3">The journey</h2>
        <p>The earliest signed drawing here is Vishwaroopa, from October 2021: a graphite study of a hundred hands and jewels. From there the drawings grew darker and bolder, into charcoal temple scenes, and the paintings grew brighter, into canvases full of light.</p>
        <h2 className="h3">Favourite mediums</h2>
        <p>Charcoal and white on black paper for deities, because light drawn on dark looks like a lamp in a shrine. Graphite for the finest detail. Acrylic for fur, feathers, petals and water. Fine-liner and markers for mandalas.</p>
        <h2 className="h3">What inspires the work</h2>
        <p>Temple towers and carved arches, the faces of saints, animals that look straight back at you, and places that feel calm: a stream, a sunflower field, a path through the woods.</p>
        <blockquote>Draw the light, and let the dark hold it.</blockquote>
        <h2 className="h3">Exhibitions, workshops and achievements</h2>
        <p className="note">Add real entries here: exhibitions, competitions, workshops taught or attended, and any prizes.</p>
        <ol className="timeline">
          <li><time>Year</time><span>Exhibition or award, place</span></li>
          <li><time>Year</time><span>Workshop, place</span></li>
        </ol>
      </div>
    </div>
  </section>
}

/* ---------- process ---------- */
const STAGES = [['Initial outline', 'url(#outline)'], ['First tones', 'grayscale(1) contrast(.55) brightness(1.18)'], ['Shading', 'grayscale(1) contrast(.9)'], ['Colour', 'saturate(.45) contrast(.95)'], ['Finished', 'none']]
function Process() {
  const ba = bySlug('old-car'), tl = bySlug('stilt-houses-at-dusk'), map = bySlug('world-in-mandalas')
  const [x, setX] = useState(50)
  const [frame, setFrame] = useState(0), [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setFrame(f => { if (f >= STAGES.length - 1) { setPlaying(false); return f } return f + 1 }), 1200)
    return () => clearInterval(t)
  }, [playing])
  const play = () => { if (frame >= STAGES.length - 1) setFrame(0); setPlaying(p => !p) }
  const mixes = [['#2d55c8', '#f0c419', '#3f8f3a', 'Ultramarine and yellow make the leaf greens'], ['#d2213d', '#f4efe2', '#e98aa6', 'Crimson and white make the gerbera pinks'], ['#e8742a', '#3a3fb8', '#6b5a63', 'Orange and ultramarine make a soft shadow grey'], ['#1d8fbf', '#f4efe2', '#9fd3ea', 'Cerulean and white make the reef water']]
  return <>
    <section className="wrap section first">
      <h1 className="h1">Behind the art</h1>
      <p className="lead narrow">How a piece grows, from the first light line to the last highlight.</p>
      <ol className="stages">
        {[[bySlug('ram-lalla'), 'url(#outline)', 'Initial outline', 'The grid under Ram Lalla is still visible on the paper: proportions are measured square by square before any shading begins.'],
          [bySlug('vishwaroopa'), 'none', 'Shading stages', 'Graphite goes on in layers, light to dark, until jewels, crowns and folds of cloth stand off the page.'],
          [bySlug('shirdi-sai-baba'), 'none', 'Charcoal blending', 'Charcoal is smudged into soft rock and shadow, then lifted back out with an eraser where the light falls.'],
          [bySlug('bouquet-in-a-glass'), 'none', 'Acrylic colour mixing', 'A handful of tubes on the table. Every colour in a painting is mixed from a small set so the whole picture holds together.']].map(([a, fl, h, t]) => <li key={h}>
          <a className="hang" href={'#art-' + a.slug}><img src={src(a.img, true)} alt={`${h}: ${a.t}`} loading="lazy" style={{ filter: fl }} /></a><h2 className="h4">{h}</h2><p>{t}</p></li>)}
      </ol>
    </section>
    <section className="tint">
      <div className="wrap">
        <h2 className="h2">Halfway, and finished</h2>
        <p className="sub">Two real photographs of the mandala world map: black line work with the colour partly in, and the finished sheet.</p>
        <div className="halves">
          <figure><div className="hang"><img src={src(map.views[1].img)} alt="The mandala map halfway: left side coloured, right side still in black line" loading="lazy" style={{ aspectRatio: 1 / ratio(map.views[1].img) }} /></div><figcaption>Halfway: colour going in</figcaption></figure>
          <figure><div className="hang"><img src={src(map.img)} alt="The finished mandala world map, fully coloured" loading="lazy" style={{ aspectRatio: 1 / ratio(map.img) }} /></div><figcaption>Finished</figcaption></figure>
        </div>
      </div>
    </section>
    <section className="wrap section two">
      <div>
        <h2 className="h2">Before and after</h2>
        <div className="ba" style={{ '--x': x + '%' }}>
          <img src={src(ba.img, true)} alt="Before: the outline drawing" style={{ filter: 'url(#outline)' }} />
          <img className="after" src={src(ba.img, true)} alt="After: the finished painting" />
          <i className="knob" aria-hidden="true" />
        </div>
        <label className="range"><span>Drag to compare the outline with the finished painting</span><input type="range" min="0" max="100" value={x} onChange={e => setX(+e.target.value)} /></label>
        <p className="note">The outline is traced from the finished photo. Replace it with a real photo of the pencil drawing on the canvas.</p>
      </div>
      <div>
        <h2 className="h2">Time-lapse</h2>
        <div className="hang tl"><img src={src(tl.img, true)} alt={`Time-lapse of ${tl.t}: ${STAGES[frame][0]}`} style={{ filter: STAGES[frame][1] }} /></div>
        <div className="tl-ctl">
          <button type="button" className="btn primary" onClick={play}>{playing ? 'Pause' : frame === STAGES.length - 1 ? 'Replay' : 'Play time-lapse'}</button>
          <ol className="tl-steps">{STAGES.map(([n], i) => <li key={n}><button type="button" aria-current={i === frame} onClick={() => { setPlaying(false); setFrame(i) }}>{n}</button></li>)}</ol>
        </div>
        <p className="note">Simulated from the finished painting. Replace with a real time-lapse video (MP4) from Instagram.</p>
      </div>
    </section>
    <section className="wrap section two">
      <div>
        <h2 className="h2">Colour mixing</h2>
        <ul className="mix">{mixes.map(([a, b, c, t]) => <li key={t}><span className="dab" style={{ '--c': a }} /><span className="plus">+</span><span className="dab" style={{ '--c': b }} /><span className="plus">=</span><span className="dab big" style={{ '--c': c }} /><span>{t}</span></li>)}</ul>
        <h3 className="h4">The working palette</h3>
        <Ramp m="acrylic" big />
      </div>
      <div>
        <h2 className="h2">The workspace</h2>
        <div className="work-photos">
          <div className="hang"><img src={src('rooster-and-hen-2', true)} alt="An unstretched canvas drying on the marble table" loading="lazy" /></div>
          <div className="hang"><img src={src('guinea-pig-2', true)} alt="The guinea pig painting on the same table" loading="lazy" /></div>
        </div>
        <p className="note">Canvases are often painted unstretched, flat on the table. Add photos of the desk, easel and materials here.</p>
      </div>
    </section>
  </>
}

/* ---------- reviews, journal, faq, contact ---------- */
function Reviews({ short }) {
  return <>
    {!short && <p className="note">Placeholders showing the layout. Replace them with real messages from buyers in src/data.js.</p>}
    <ul className="reviews">{REVIEWS.map(r => { const a = bySlug(r.slug); return <li key={r.name}>
      <blockquote>{r.text}</blockquote>
      <div className="by"><a href={'#art-' + a.slug} className="mount mini"><img src={src(a.img, true)} alt={`Artwork for ${r.name}`} loading="lazy" /></a><p><b>{r.name}</b>{r.place}<br /><span className="meta">{r.kind}</span></p></div>
    </li> })}</ul>
  </>
}
function Journal() {
  return <section className="wrap section first">
    <h1 className="h1">Journal</h1>
    <p className="lead narrow">Notes from the studio on technique and the stories behind the work.</p>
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
    <p>Something else? <a href="#contact">Send a message</a>.</p>
  </section>
}
const CUSTOM = ['Pencil portrait', 'Charcoal portrait', 'Deity drawing', 'Pet or animal painting', 'Acrylic painting of a place', 'Mandala artwork', 'Gift or special occasion']
const TOPICS = ['Buying an artwork from the collection', ...CUSTOM, 'Workshop', 'Business or collaboration', 'Something else']
function Contact() {
  const [f, setF] = useState(() => {
    const m = sessionStorage.getItem('k-enquiry'), similar = sessionStorage.getItem('k-similar')
    return { name: '', contact: '', type: m ? TOPICS[0] : similar ? similar : CUSTOM[0], size: 'A4 (21 × 29.7 cm)', budget: '₹5,000 – ₹10,000', date: '', msg: m || '' }
  })
  useEffect(() => { sessionStorage.removeItem('k-enquiry'); sessionStorage.removeItem('k-similar') }, [])
  const [photo, setPhoto] = useState(null), [err, setErr] = useState(''), [ready, setReady] = useState('')
  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo])
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const custom = CUSTOM.includes(f.type)
  const submit = e => {
    e.preventDefault()
    if (!f.name.trim() || !f.contact.trim()) { setErr('Add your name and an email address or phone number so I can reply.'); return }
    if (!custom && !f.msg.trim()) { setErr('Add a short message so I know how to help.'); return }
    setErr('')
    const lines = [`Enquiry: ${f.type}`, `Name: ${f.name}`, `Contact: ${f.contact}`]
    if (custom) lines.push(`Preferred size: ${f.size}`, `Budget: ${f.budget}`, `Needed by: ${f.date || 'Flexible'}`, `Reference photo: ${photo ? photo.name + ' (attach it when you send)' : 'Will send separately'}`)
    lines.push('', f.msg.trim() || 'No extra details yet.')
    setReady(lines.join('\n'))
  }
  return <section className="wrap section first">
    <h1 className="h1">Get in touch</h1>
    <p className="lead narrow">Want a drawing of a deity for your home, a portrait of someone you love, a painting of your pet, or one of the pieces in the collection? Tell me a little about it and I’ll reply within two working days.</p>
    <ul className="channels">
      <li><a href={ARTIST.instagram} target="_blank" rel="noopener"><b>Instagram</b><span>{ARTIST.instagramHandle}</span></a></li>
      <li><a href={`mailto:${ARTIST.email}`}><b>Email</b><span>{ARTIST.email}</span></a></li>
      <li><a href={`https://wa.me/${ARTIST.whatsapp}`} target="_blank" rel="noopener"><b>WhatsApp</b><span>{ARTIST.whatsappShow}</span></a></li>
    </ul>
    <div className="form-wrap">
      <h2 className="h2">Send an enquiry</h2>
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
          <p className="field full"><label htmlFor="k-msg">{custom ? <>Tell me about it <span className="opt">optional</span></> : 'Your message'}</label><textarea id="k-msg" rows="5" value={f.msg} onChange={set('msg')} placeholder={custom ? 'Who or what it is, the occasion, background, framing, your city' : ''} /></p>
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
  const [theme, setTheme] = useStored('k-theme', 'dark')
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  const toggle = useCallback(s => setFavs(f => f.includes(s) ? f.filter(x => x !== s) : [...f, s]), [setFavs])
  const [msg, setMsg] = useState('')
  const toggleAnnounce = s => { toggle(s); setMsg(favs.includes(s) ? `${bySlug(s).t} removed from saved` : `${bySlug(s).t} saved`) }
  let view = h, page
  const P = { favs, toggle: toggleAnnounce }
  if (h.startsWith('art-')) { view = 'work'; page = <Detail slug={h.slice(4)} {...P} /> }
  else if (h.startsWith('work')) {
    view = 'work'
    const rest = h.slice(5), preset = rest.startsWith('colour-') ? { colour: '#' + rest.slice(7) } : MEDIA[rest] ? { m: rest } : {}
    page = <Collection {...P} preset={preset} />
  }
  else page = ({
    about: <About />, process: <Process />,
    reviews: <section className="wrap section first"><h1 className="h1">Reviews</h1><p className="lead narrow">What clients say about their portraits and paintings.</p><Reviews /></section>,
    journal: <Journal />, faq: <Faq />, contact: <Contact />,
    sold: <ListPage title="Sold collection" lead="Works now living in other homes. Ask for a similar piece through the contact page." list={ART.filter(a => a.st === 'Sold')} {...P} empty={<div className="empty"><p>Nothing is marked as sold yet. When a piece sells, set its availability to Sold in src/data.js and it will move here.</p><a className="btn" href="#work">Browse the collection</a></div>} />,
    saved: <ListPage title="Saved artworks" lead="Your shortlist, kept in this browser." list={ART.filter(a => favs.includes(a.slug))} {...P} empty={<div className="empty"><p>Nothing saved yet. Tap the heart on any artwork to keep it here.</p><a className="btn primary" href="#work">Browse the collection</a></div>} />,
  })[h] || (view = 'home', <Home {...P} />)
  useEffect(() => { document.title = h.startsWith('art-') ? `${bySlug(h.slice(4))?.t ?? 'Artwork'}, ${ARTIST.name}` : `K: drawings and paintings by ${ARTIST.name}` }, [h])
  return <>
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><filter id="outline" colorInterpolationFilters="sRGB"><feColorMatrix type="saturate" values="0" /><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" /><feComponentTransfer><feFuncR type="linear" slope="-5" intercept="1" /><feFuncG type="linear" slope="-5" intercept="1" /><feFuncB type="linear" slope="-5" intercept="1" /></feComponentTransfer></filter></svg>
    <button type="button" className="skip" onClick={() => { const m = document.getElementById('main'); m.focus(); m.scrollIntoView() }}>Skip to content</button>
    <Header view={view} favs={favs} theme={theme} setTheme={setTheme} />
    <main id="main" tabIndex={-1} key={h}>{page}</main>
    <Footer />
    <p className="sr" aria-live="polite">{msg}</p>
  </>
}
