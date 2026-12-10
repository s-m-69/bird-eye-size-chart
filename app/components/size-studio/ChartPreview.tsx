import { useMemo, useRef, useState } from 'react';
import type { ChartData } from '../../models/sizeStudio.server';
import embedCss from '../../../extensions/size-studio/assets/size-studio-embed.css?raw';
import guideCss from '../../../extensions/size-studio/assets/size-studio-v12.css?raw';
import embedJs from '../../../extensions/size-studio/assets/size-studio-embed.js?raw';
import guideJs from '../../../extensions/size-studio/assets/size-studio-v12.js?raw';

type Mode = 'modal' | 'drawer';
type ChartPreviewProps = { draft: { data: ChartData }; productTitle?: string; productImage?: string; initialMode?: Mode };
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] || c));
const script = (s: string) => s.replace(/<\/script/gi, '<\\/script');
const imageUrl = (value?: string) => value && /^https:\/\//i.test(value) ? value : '';

// Use the exact deployed storefront assets, isolated from the embedded admin.
// The preview has no credentials, cannot navigate its parent, and never tracks.
function previewDocument(chart: ChartData, title: string, image: string, mode: Mode) {
  const safeTitle = escape(title);
  const photo = escape(imageUrl(image));
  const data = escape(JSON.stringify(chart));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
  body{margin:0;font-family:Arial,sans-serif;color:#033c4f;background:#f5f5f4}header.demo{padding:20px;background:white;font-weight:700;border-bottom:1px solid #ddd}main.demo{padding:30px;display:grid;grid-template-columns:1fr 1fr;gap:25px}.demo-photo{min-height:250px;background:#e6e7e5;display:grid;place-items:center}.demo-photo img{width:100%;height:auto;display:block}.demo-photo span{font-size:12px;color:#60747b}.size_select{display:flex;gap:12px;align-items:center}.product__title h1{font-size:24px;font-weight:500}@media(max-width:650px){main.demo{display:block;padding:16px}.demo-photo{min-height:180px}}
  ${embedCss}\n${guideCss}</style></head><body><header class="demo">CUSTOMER PREVIEW</header><main class="demo"><div class="demo-photo">${photo ? `<img src="${photo}" alt="${safeTitle}">` : '<span>No product image selected</span>'}</div><div class="product__info-wrapper"><div class="product__title"><h1>${safeTitle}</h1></div><div class="size_select"><span>Size</span><span class="perfect_fit"></span></div></div></main>
  <div class="bss" data-bss-v9-root data-bss-product-id="preview" data-bss-product-title="${safeTitle}" data-bss-product-image="${photo}" data-bss-mode="${mode}" data-bss-json="${data}" data-bss-button-label="Find Your Perfect Fit" data-bss-hide-kiwi="false" style="--bss-accent:#033C4F;--bss-text:#033C4F;--bss-panel-bg:#FFFFFF;--bss-table-head:#F8FAFA;--bss-separator:#DEE7E9;--bss-muted:#627980;--bss-overlay-opacity:.58;--bss-space:24px;--bss-modal-width:780px;--bss-radius:0px"><div class="bss__layer" data-bss-layer data-bss-mode="${mode}" data-bss-redesign="true" hidden><div class="bss__scrim" data-bss-close aria-hidden="true"></div><section class="bss__panel" role="dialog" aria-modal="true" aria-labelledby="bss-preview-title" tabindex="-1"><div class="bss__head"><h2 class="bss__heading" id="bss-preview-title">${safeTitle}</h2><button class="bss__close" type="button" data-bss-close aria-label="Close size guide"><span class="bss__close-mark" aria-hidden="true">×</span></button></div><div class="bss__content" data-bss-content></div></section></div></div><div hidden data-bss-v12-global data-bss-quickview="false" data-bss-tracking="false"></div>
  <script>${script(embedJs)}</script><script>${script(guideJs)}</script><script>document.addEventListener('DOMContentLoaded',()=>document.querySelector('.bss-v9-trigger')?.click());</script></body></html>`;
}

export function ChartPreview({ draft, productTitle, productImage, initialMode = 'modal' }: ChartPreviewProps) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = productTitle || 'PRODUCT NAME';
  const doc = useMemo(() => previewDocument(draft.data, title, productImage || '', mode), [draft.data, title, productImage, mode]);
  const switcher = <div role="group" aria-label="Preview layout" style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}}>{(['modal','drawer'] as const).map(value => <button key={value} type="button" aria-pressed={mode===value} className={'bs-v11-btn '+(mode===value?'primary':'subtle')} onClick={()=>setMode(value)}>{value==='modal'?'Centred modal':'Side drawer'}</button>)}</div>;
  const frame = (height: string) => <iframe title={`${mode === 'drawer' ? 'Side drawer' : 'Centred modal'} customer preview`} sandbox="allow-scripts" srcDoc={doc} style={{width:'100%',height,border:'1px solid #e1e8ea',display:'block',background:'#f5f5f4'}}/>;
  return <section aria-label="Customer-facing size guide preview">
    {switcher}<p className="bs-v11-muted">Preview only. Save the storefront layout on the dashboard to change the live product page.</p>
    <button type="button" className="bs-v11-btn subtle" style={{margin:'8px 0 12px'}} onClick={()=>{dialog.current?.showModal();setExpanded(true);}}>Open full-size preview ↗</button>
    {!expanded && frame('min(680px, 75vh)')}
    {!productTitle && <p className="bs-v11-muted">Assign a product to preview its title and image.</p>}
    <dialog ref={dialog} onClose={()=>setExpanded(false)} style={{width:'min(1200px, 96vw)',maxWidth:'96vw',maxHeight:'96vh',padding:20,border:'1px solid #ddd',background:'#fff',color:'#033c4f',overflow:'auto'}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center'}}><h2 style={{margin:'0 0 12px'}}>Customer preview</h2><button type="button" className="bs-v11-btn" onClick={()=>dialog.current?.close()}>Close preview</button></div>
      {expanded && <>{switcher}{frame('min(780px, 72vh)')}</>}
    </dialog>
  </section>;
}
