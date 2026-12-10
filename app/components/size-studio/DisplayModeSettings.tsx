import { useFetcher } from 'react-router';
import type { DisplayMode } from '../../models/sizeStudio.server';

export function DisplayModeSettings({ mode, error }: { mode: DisplayMode | null; error: string | null }) {
  const fetcher = useFetcher<{ok?: string; error?: string; displayMode?: DisplayMode}>();
  return <section aria-label="Storefront display" style={{padding:'20px 0',borderBottom:'1px solid #e1e8ea',marginBottom:20}}>
    <h2 style={{fontSize:20,margin:'0 0 6px'}}>Storefront display</h2>
    <p className="bs-v11-muted">Choose how the size guide opens on product pages. Quick-view guides remain centred. Changes apply after saving; use Theme setting to retain each theme&apos;s original layout. Selecting the redesigned side drawer opts your store into the new experience.</p>
    {error ? <p role="alert" className="bs-v11-error">Unable to read the current setting: {error}. Reload before changing it.</p> :
      <fetcher.Form method="post" style={{display:'flex',alignItems:'center',gap:12,flexWrap:'wrap',marginTop:14}}>
        <input type="hidden" name="intent" value="save-display-mode"/>
        <label htmlFor="bss-storefront-mode">Size guide layout</label>
        <select key={mode} id="bss-storefront-mode" name="mode" defaultValue={mode || 'theme'} disabled={fetcher.state !== 'idle'} style={{padding:'10px',font:'inherit',border:'1px solid #b9cdd1',background:'#fff'}}>
          <option value="theme">Theme setting (original layout)</option><option value="modal">Centred modal</option><option value="drawer">Redesigned side drawer (opt in)</option>
        </select>
        <button type="submit" className="bs-v11-btn primary" disabled={fetcher.state !== 'idle'}>{fetcher.state !== 'idle' ? 'Saving…' : 'Save display'}</button>
      </fetcher.Form>}
    {fetcher.data?.error && <p role="alert" className="bs-v11-error">{fetcher.data.error}</p>}
    {fetcher.data?.ok && fetcher.state === 'idle' && <p role="status" className="bs-v11-muted">{fetcher.data.ok}</p>}
  </section>;
}
