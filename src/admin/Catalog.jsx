import { useEffect, useState } from 'react'
import { supabase, euro } from '../lib/supabase'

async function uploadVideo(file) {
  if (file.size > 50 * 1024 * 1024) throw new Error('Vidéo trop lourde : 50 Mo maximum. Raccourcissez-la ou compressez-la.')
  const ext = file.name.split('.').pop().toLowerCase()
  const path = `videos/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('sandresine').upload(path, file, { cacheControl: '31536000', contentType: file.type })
  if (error) throw error
  return supabase.storage.from('sandresine').getPublicUrl(path).data.publicUrl
}

async function uploadImage(file) {
  const ext = file.name.split('.').pop().toLowerCase()
  const path = `produits/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('sandresine').upload(path, file, { cacheControl: '31536000', contentType: file.type })
  if (error) throw error
  return supabase.storage.from('sandresine').getPublicUrl(path).data.publicUrl
}

export default function Catalog() {
  const [cats, setCats] = useState(null)
  const [catId, setCatId] = useState(null)
  const [products, setProducts] = useState([])
  const [prodId, setProdId] = useState(null)

  const loadCats = () => supabase.from('sr_categories').select('*').order('position').then(({ data }) => setCats(data || []))
  const loadProducts = (id) => supabase.from('sr_products').select('*, sr_product_prices(price)').eq('category_id', id).order('position').then(({ data }) => setProducts(data || []))
  useEffect(() => { loadCats() }, [])
  useEffect(() => { if (catId && catId !== 'new') loadProducts(catId); else setProducts([]); setProdId(null) }, [catId])

  if (!cats) return <div className="loader" />
  const cat = cats.find((c) => c.id === catId)

  return (
    <div className="catalog">
      <aside className="card cat-list">
        <h3>Catégories</h3>
        {cats.map((c) => (
          <button key={c.id} className={c.id === catId ? 'cat-item active' : 'cat-item'} onClick={() => setCatId(c.id)}>
            {c.name} {!c.active && <span className="muted small">(masquée)</span>}
          </button>
        ))}
        <button className="btn btn-sm btn-block" onClick={() => setCatId('new')}>+ Nouvelle catégorie</button>
      </aside>

      <section className="cat-main">
        {!catId && <p className="muted center">Choisissez une catégorie à gauche, ou créez-en une.</p>}
        {catId && (
          <CategoryForm key={catId} cat={cat} onSaved={(id) => { loadCats(); setCatId(id) }} onDeleted={() => { loadCats(); setCatId(null) }} />
        )}
        {cat && (
          <div className="card">
            <div className="row-between"><h3>Produits de « {cat.name} »</h3><button className="btn btn-sm" onClick={() => setProdId('new')}>+ Nouveau produit</button></div>
            {products.length === 0 && <p className="muted">Aucun produit dans cette catégorie.</p>}
            <div className="prod-list">
              {products.map((p) => {
                const prices = (p.sr_product_prices || []).map((x) => Number(x.price))
                return (
                  <button key={p.id} className={p.id === prodId ? 'prod-item active' : 'prod-item'} onClick={() => setProdId(p.id)}>
                    <span className="prod-thumb" style={p.images?.[0] ? { backgroundImage: `url(${p.images[0]})` } : undefined} />
                    <span>{p.name}{!p.active && <span className="muted small"> (masqué)</span>}<br /><span className="muted small">{prices.length ? `${euro(Math.min(...prices))}${prices.length > 1 ? ' – ' + euro(Math.max(...prices)) : ''}` : 'aucun tarif'}</span></span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
        {cat && prodId && (
          <ProductForm key={prodId} productId={prodId === 'new' ? null : prodId} categoryId={cat.id} categories={cats}
            onSaved={(id) => { loadProducts(cat.id); setProdId(id) }} onDeleted={() => { loadProducts(cat.id); setProdId(null) }} />
        )}
      </section>
    </div>
  )
}

function CategoryForm({ cat, onSaved, onDeleted }) {
  const [f, setF] = useState(cat || { name: '', description: '', image_url: '', position: 0, active: true })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('')
    const row = { name: f.name, description: f.description, image_url: f.image_url || null, position: Number(f.position) || 0, active: f.active }
    const res = cat ? await supabase.from('sr_categories').update(row).eq('id', cat.id).select().single() : await supabase.from('sr_categories').insert(row).select().single()
    setBusy(false)
    if (res.error) return setMsg(res.error.message)
    setMsg('Enregistré ✓'); onSaved(res.data.id)
  }
  const del = async () => {
    if (!window.confirm(`Supprimer la catégorie « ${cat.name} » et TOUS ses produits ?`)) return
    const { error } = await supabase.from('sr_categories').delete().eq('id', cat.id)
    if (error) alert(error.message); else onDeleted()
  }
  const upload = async (e) => {
    const file = e.target.files[0]; if (!file) return
    try { setBusy(true); setF({ ...f, image_url: await uploadImage(file) }) } catch (er) { alert(er.message) } finally { setBusy(false) }
  }
  return (
    <form className="card form" onSubmit={save}>
      <h3>{cat ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</h3>
      <label>Nom<input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label>Description<textarea className="input" rows="2" value={f.description || ''} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
      <div className="row2">
        <label>Photo de la catégorie<input type="file" accept="image/*" onChange={upload} /></label>
        {f.image_url && <div className="img-preview" style={{ backgroundImage: `url(${f.image_url})` }} />}
      </div>
      <div className="row2">
        <label>Ordre d'affichage<input className="input" type="number" value={f.position} onChange={(e) => setF({ ...f, position: e.target.value })} /></label>
        <label className="check"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Visible dans la boutique</label>
      </div>
      {msg && <p className="success">{msg}</p>}
      <div className="actions">
        <button className="btn" disabled={busy}>Enregistrer</button>
        {cat && <button type="button" className="btn btn-danger" onClick={del}>Supprimer</button>}
      </div>
    </form>
  )
}

function ProductForm({ productId, categoryId, categories, onSaved, onDeleted }) {
  const [f, setF] = useState(null)
  const [prices, setPrices] = useState([])
  const [options, setOptions] = useState([])
  const [removed, setRemoved] = useState({ prices: [], options: [] })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!productId) {
      setF({ name: '', description: '', images: [], active: true, position: 0, category_id: categoryId })
      setPrices([{ label: 'Taille unique', price: '' }]); setOptions([]); return
    }
    supabase.from('sr_products').select('*, sr_product_prices(*), sr_product_options(*)').eq('id', productId).single().then(({ data }) => {
      const { sr_product_prices: pp, sr_product_options: po, ...rest } = data
      setF(rest)
      setPrices(pp.sort((a, b) => a.position - b.position))
      setOptions(po.sort((a, b) => a.position - b.position))
    })
  }, [productId, categoryId])

  if (!f) return <div className="loader" />

  const upload = async (e) => {
    const files = [...e.target.files]; if (!files.length) return
    setBusy(true)
    try { const urls = []; for (const file of files) urls.push(await uploadImage(file)); setF((x) => ({ ...x, images: [...(x.images || []), ...urls] })) }
    catch (er) { alert(er.message) } finally { setBusy(false); e.target.value = '' }
  }
  const uploadVid = async (e) => {
    const file = e.target.files[0]; if (!file) return
    setBusy(true); setMsg('Envoi de la vidéo…')
    try { const url = await uploadVideo(file); setF((x) => ({ ...x, video_url: url })); setMsg('') }
    catch (er) { setMsg(er.message) } finally { setBusy(false); e.target.value = '' }
  }
  const moveImg = (i, d) => { const im = [...f.images]; const j = i + d; if (j < 0 || j >= im.length) return; [im[i], im[j]] = [im[j], im[i]]; setF({ ...f, images: im }) }

  const save = async (e) => {
    e.preventDefault(); setMsg('')
    if (!prices.length) return setMsg('Ajoutez au moins un tarif.')
    setBusy(true)
    const row = { name: f.name, description: f.description, images: f.images, video_url: f.video_url || null, active: f.active, position: Number(f.position) || 0, category_id: f.category_id }
    const res = productId ? await supabase.from('sr_products').update(row).eq('id', productId).select().single() : await supabase.from('sr_products').insert(row).select().single()
    if (res.error) { setBusy(false); return setMsg(res.error.message) }
    const pid = res.data.id
    const errs = []
    if (removed.prices.length) { const r = await supabase.from('sr_product_prices').delete().in('id', removed.prices); if (r.error) errs.push(r.error.message) }
    if (removed.options.length) { const r = await supabase.from('sr_product_options').delete().in('id', removed.options); if (r.error) errs.push(r.error.message) }
    for (const [i, p] of prices.entries()) {
      const r2 = { product_id: pid, label: p.label, price: Number(String(p.price).replace(',', '.')) || 0, position: i }
      const r = p.id ? await supabase.from('sr_product_prices').update(r2).eq('id', p.id) : await supabase.from('sr_product_prices').insert(r2)
      if (r.error) errs.push(r.error.message)
    }
    for (const [i, o] of options.entries()) {
      const r2 = { product_id: pid, label: o.label, price: Number(String(o.price).replace(',', '.')) || 0, needs_text: !!o.needs_text, text_hint: o.text_hint || null, position: i }
      const r = o.id ? await supabase.from('sr_product_options').update(r2).eq('id', o.id) : await supabase.from('sr_product_options').insert(r2)
      if (r.error) errs.push(r.error.message)
    }
    setBusy(false)
    setRemoved({ prices: [], options: [] })
    if (errs.length) return setMsg(errs.join(' / '))
    setMsg('Produit enregistré ✓')
    onSaved(pid)
  }

  const del = async () => {
    if (!window.confirm(`Supprimer « ${f.name} » ?`)) return
    const { error } = await supabase.from('sr_products').delete().eq('id', productId)
    if (error) alert(error.message); else onDeleted()
  }

  const setP = (i, k, v) => setPrices(prices.map((p, j) => (j === i ? { ...p, [k]: v } : p)))
  const setO = (i, k, v) => setOptions(options.map((o, j) => (j === i ? { ...o, [k]: v } : o)))

  return (
    <form className="card form" onSubmit={save}>
      <h3>{productId ? `Modifier « ${f.name} »` : 'Nouveau produit'}</h3>
      <label>Nom du produit<input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label>Description<textarea className="input" rows="4" value={f.description || ''} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
      <div className="row2">
        <label>Catégorie<select className="input" value={f.category_id} onChange={(e) => setF({ ...f, category_id: e.target.value })}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Ordre d'affichage<input className="input" type="number" value={f.position} onChange={(e) => setF({ ...f, position: e.target.value })} /></label>
      </div>
      <label className="check"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Visible dans la boutique</label>

      <fieldset className="box">
        <legend>Photos</legend>
        <div className="img-list">
          {(f.images || []).map((u, i) => (
            <div key={u} className="img-item" style={{ backgroundImage: `url(${u})` }}>
              <div className="img-tools">
                <button type="button" onClick={() => moveImg(i, -1)} aria-label="Avant">◀</button>
                <button type="button" onClick={() => setF({ ...f, images: f.images.filter((x) => x !== u) })} aria-label="Retirer">✕</button>
                <button type="button" onClick={() => moveImg(i, 1)} aria-label="Après">▶</button>
              </div>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple onChange={upload} disabled={busy} />
        <p className="small muted">La première photo est utilisée comme vignette.</p>
      </fieldset>

      <fieldset className="box">
        <legend>Vidéo (facultative)</legend>
        {f.video_url && (
          <div className="video-admin">
            <video src={f.video_url} controls playsInline preload="metadata" />
            <button type="button" className="btn btn-sm btn-danger" onClick={() => setF({ ...f, video_url: null })}>Retirer la vidéo</button>
          </div>
        )}
        <input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={uploadVid} disabled={busy} />
        <p className="small muted">MP4 de préférence, 50 Mo maximum. Une courte vidéo (10 à 30 secondes) se charge vite chez vos clients.</p>
      </fieldset>

      <fieldset className="box">
        <legend>Tarifs (selon la taille ou le modèle)</legend>
        {prices.map((p, i) => (
          <div key={p.id || i} className="line">
            <input className="input" placeholder="ex : Petit (4 cm)" required value={p.label} onChange={(e) => setP(i, 'label', e.target.value)} />
            <input className="input price-input" placeholder="Prix €" required inputMode="decimal" value={p.price} onChange={(e) => setP(i, 'price', e.target.value)} />
            <button type="button" className="icon-btn" onClick={() => { if (p.id) setRemoved({ ...removed, prices: [...removed.prices, p.id] }); setPrices(prices.filter((_, j) => j !== i)) }} aria-label="Supprimer">✕</button>
          </div>
        ))}
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setPrices([...prices, { label: '', price: '' }])}>+ Ajouter un tarif</button>
      </fieldset>

      <fieldset className="box">
        <legend>Options de personnalisation payantes</legend>
        {options.map((o, i) => (
          <div key={o.id || i} className="opt-block">
            <div className="line">
              <input className="input" placeholder="ex : Prénom gravé" required value={o.label} onChange={(e) => setO(i, 'label', e.target.value)} />
              <input className="input price-input" placeholder="+ €" inputMode="decimal" value={o.price} onChange={(e) => setO(i, 'price', e.target.value)} />
              <button type="button" className="icon-btn" onClick={() => { if (o.id) setRemoved({ ...removed, options: [...removed.options, o.id] }); setOptions(options.filter((_, j) => j !== i)) }} aria-label="Supprimer">✕</button>
            </div>
            <div className="line">
              <label className="check small"><input type="checkbox" checked={!!o.needs_text} onChange={(e) => setO(i, 'needs_text', e.target.checked)} /> Le client doit saisir un texte</label>
              {o.needs_text && <input className="input" placeholder="Indication (ex : Prénom à graver)" value={o.text_hint || ''} onChange={(e) => setO(i, 'text_hint', e.target.value)} />}
            </div>
          </div>
        ))}
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOptions([...options, { label: '', price: '', needs_text: false }])}>+ Ajouter une option</button>
      </fieldset>

      {msg && <p className={msg.includes('✓') ? 'success' : 'error'}>{msg}</p>}
      <div className="actions">
        <button className="btn" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer le produit'}</button>
        {productId && <button type="button" className="btn btn-danger" onClick={del}>Supprimer</button>}
      </div>
    </form>
  )
}
