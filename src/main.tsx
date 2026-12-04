import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Viewer} from './Viewer';
import {SAMPLE,svgContours} from './svg';
import {bundle,download,stl,threeMF} from './export';
import {CATEGORIES,MODELS,type CategoryId,type ModelId} from './catalog';
import type {Result,Mode} from './types';
import './style.css';
function App(){
 const [category,setCategory]=useState<CategoryId>('christmas'),[model,setModel]=useState<ModelId>('penguin');
 const [mode,setMode]=useState<Mode>('integrated');
 const [name,setName]=useState('Sofia'),[clearance,setClearance]=useState(0.2),[svg,setSvg]=useState(SAMPLE);
 const [result,setResult]=useState<Result>(),[busy,setBusy]=useState(false),[error,setError]=useState(''),[exploded,setExploded]=useState(false),[offline,setOffline]=useState('Cache offline in preparazione…');
 const [dirty,setDirty]=useState(false),[view,setView]=useState<'perspective'|'front'|'back'>('perspective');
 const worker=useRef<Worker|null>(null),seq=useRef(0);
 const activeCategory=CATEGORIES.find(c=>c.id===category)!;
 const models=MODELS.filter(m=>m.category===category),available=models.length>0;
 const selected=MODELS.find(m=>m.id===model)!;
 useEffect(()=>{
  const w=new Worker(new URL('./geometry.worker.ts',import.meta.url),{type:'module'});worker.current=w;
  w.onmessage=e=>{if(e.data.id!==seq.current)return;setBusy(false);if(e.data.error){setError(e.data.error);setResult(undefined);}else {setResult(e.data.result);setError('');}};
  w.onerror=e=>{setBusy(false);setError(e.message||'Errore Web Worker');};generate();
  if('serviceWorker' in navigator)navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').then(async()=>{await navigator.serviceWorker.ready;setOffline('Risorse salvate · pronto per test offline');}).catch(e=>setOffline('Cache non disponibile: '+e));
  return()=>w.terminate();
 },[]);
 function markPending(){seq.current++;setBusy(false);setDirty(true);setError('');}
 function chooseCategory(id:CategoryId){setCategory(id);setResult(undefined);setExploded(false);seq.current++;setBusy(false);setError('');const first=MODELS.find(m=>m.category===id);if(first){setModel(first.id);setDirty(true);}else setDirty(false);}
 function generate(){if(!available)return;setError('');setDirty(false);try{const contours=svgContours(model==='technical'?svg:SAMPLE);setResult(undefined);setBusy(true);worker.current?.postMessage({id:++seq.current,config:{name,clearance,contours,mode,model},fontUrl:new URL(import.meta.env.BASE_URL+'fonts/NotoSans.ttf',location.origin).href});}catch(e){setError(String(e));setBusy(false);}}
 async function save(kind:'zip'|'3mf'|'stl'){if(!result||dirty||busy)return;try{if(kind==='stl')download(stl(result.bodies.find(b=>b.name==='targhetta')!),'targhetta.stl','model/stl');else download(await(kind==='zip'?bundle:threeMF)(result.bodies),'segnaposto.'+kind,kind==='zip'?'application/zip':'model/3mf');}catch(e){setError(String(e));}}
 const colors=result?[...new Set(result.bodies.map(b=>b.color))]:selected.colors;
 return <main>
  <header><span>LA TUA TAVOLA, OGNI FESTA</span><h1>Place Card Studio</h1><p>Un piccolo personaggio. Il nome di una persona speciale. Scegli la festa e crea il tuo segnaposto da stampare in 3D.</p></header>
  <nav className="categories" aria-label="Festività">{CATEGORIES.map(c=><button key={c.id} className={'category '+(category===c.id?'selected':'')} aria-pressed={category===c.id} onClick={()=>chooseCategory(c.id)}><span className="category-symbol" aria-hidden="true">{c.symbol}</span><strong>{c.name}</strong><small>{c.description}</small><span className="category-count">{MODELS.filter(m=>m.category===c.id).length?MODELS.filter(m=>m.category===c.id).length+' modello disponibile':'Collezione in preparazione'}</span></button>)}</nav>
  {available?<>
  <div className="collection-heading"><div><span className="eyebrow">COLLEZIONE {activeCategory.name.toUpperCase()}</span><h2>{selected.name}</h2><p>{selected.description}</p></div><div className="palette" aria-label={colors.length+' colori'}>{colors.map(color=><span key={color} style={{background:color}} title={color}/>)}<small>{colors.length} colori</small></div></div>
  <div className="layout"><section className="panel"><h2>Personalizza il segnaposto</h2>
   <label>Modello<select aria-label="Modello" value={model} onChange={e=>{setModel(e.target.value as ModelId);setExploded(false);markPending();}}>{models.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}<optgroup label="Collaudo tecnico"><option value="technical">Targhetta tecnica</option></optgroup></select></label>
   <label>Nome<input value={name} maxLength={24} onChange={e=>{setName(e.target.value);markPending();}}/></label>
   <label>Costruzione<select value={mode} onChange={e=>{setMode(e.target.value as Mode);markPending();}}><option value="integrated">Assieme integrato · senza incastri</option><option value="removable">Parti intercambiabili · con incastri</option></select></label>
   <p className="hint">{mode==='integrated'?'Stampa insieme in più colori. Nessun tenone e nessuna sede.':model==='penguin'?'Basetta e targhetta rimovibili: due incastri con gioco regolabile.':'Targhetta con tenone e basetta con sede, per montaggio rimovibile.'}</p>
   <label>Gioco incastro per lato (mm)<input disabled={mode==='integrated'} type="number" step="0.05" min="0.1" max="0.6" value={clearance} onChange={e=>{setClearance(Number(e.target.value));markPending();}}/></label>
   {model==='technical'&&<><label>Sagoma SVG (opzionale)<input type="file" accept=".svg,image/svg+xml" onChange={async e=>{const f=e.target.files?.[0];if(f){if(f.size>100000){setError('SVG massimo 100 KB');return;}setSvg(await f.text());markPending();}}}/></label><p className="hint">Sagome normalizzate a 70 × 22 mm. Usare un contorno pieno che copra il centro.</p></>}
   <button className={dirty?'generate-pending':undefined} disabled={busy} onClick={generate}>{busy?'Generazione in corso…':'Genera geometrie'}</button>
   {dirty&&<p className="pending-hint">Hai modifiche da applicare: premi «Genera geometrie».</p>}
   <p role="status" data-testid="status">{busy?'Elaborazione…':dirty?'Modifiche da applicare · premi Genera geometrie':result?`Pronto · ${result.bodies.length} mesh valide`:error?'Generazione fallita':'In attesa'}</p>{error&&<p role="alert">{error}</p>}
  </section><section className="preview-column"><div className="preview-toolbar"><span>ANTEPRIMA 3D</span><div><button aria-pressed={view==='perspective'} onClick={()=>setView('perspective')}>3D</button><button aria-pressed={view==='front'} onClick={()=>setView('front')}>Fronte</button><button aria-pressed={view==='back'} onClick={()=>setView('back')}>Retro</button><button onClick={()=>setExploded(x=>!x)}>{exploded?'Vista assemblata':'Vista esplosa'}</button></div></div>
   <div className="preview-box"><Viewer bodies={result?.bodies||[]} exploded={exploded} view={view}/>{(dirty||busy)&&<div className="preview-notice" role="status" data-testid="preview-notice"><strong>{busy?'Generazione del modello…':'Modifiche non ancora applicate'}</strong><p>{busy?'Attendi il completamento prima di scaricare i file.':result?'Il modello visibile è quello precedente. Premi «Genera geometrie» per aggiornare anteprima e file.':'Premi «Genera geometrie» per creare anteprima e file con le nuove impostazioni.'}</p>{dirty&&<button onClick={generate}>Genera geometrie</button>}</div>}</div>
   <p className="hint">Trascina per ruotare · rotella o gesto per zoom · unità mm</p>
   {model==='penguin'&&<div className="model-notes"><strong>Un pinguino, tanti dettagli</strong><p>Corpo e ali, viso e ventre, occhi sorridenti, becco e zampe, cuffie e sciarpa. Targhetta con nome in rilievo e basetta incluse.</p><span>80 × 30 mm alla base · 93 mm di altezza · quattro colori</span></div>}
  </section></div>
  <section className="exports"><span className="eyebrow">DALLA TAVOLA AL PIATTO DI STAMPA</span><h2>Scarica il tuo segnaposto</h2>{dirty&&<p className="pending-hint">Download sospesi: premi «Genera geometrie» per applicare le modifiche.</p>}<div className="buttons"><button disabled={!result||busy||dirty} onClick={()=>save('3mf')}>Scarica 3MF · {colors.length===2?'due materiali':'quattro materiali'}</button><button disabled={!result||busy||dirty} onClick={()=>save('zip')}>Scarica ZIP · tutti gli STL + 3MF</button><button disabled={!result||busy||dirty} onClick={()=>save('stl')}>Scarica STL targhetta</button></div>
   <p>{result?.diagnostics.mode==='removable'?'Parti intercambiabili con incastri. ':'Assieme integrato senza tenoni e senza sedi. '}Il 3MF mantiene i corpi separati per materiale. Lo ZIP contiene anche ogni singolo STL; lo STL targhetta non include il nome.</p><p className="hint">I file sono in posizione assemblata. Orientamento, supporti, filamenti e incastri fisici vanno verificati nello slicer e con una stampa di prova. Il formato 3MF è standard e può richiedere l’associazione dei colori in Bambu Studio.</p>
   {result&&<details className="diagnostic"><summary>Dettagli delle geometrie</summary><pre data-testid="diagnostics">{JSON.stringify({...result.diagnostics,volumes:result.bodies.map(b=>({name:b.name,mm3:+b.volume.toFixed(2),triangles:b.indices.length/3}))},null,2)}</pre></details>}
  </section></>:<section className="empty-collection"><span className="empty-symbol" aria-hidden="true">{activeCategory.symbol}</span><span className="eyebrow">COLLEZIONE {activeCategory.name.toUpperCase()}</span><h2>I prossimi segnaposto nascono qui.</h2><p>La categoria {activeCategory.name} è pronta. Non ci sono ancora modelli da generare: il primo segnaposto completo è il pinguino della collezione Natale.</p><button onClick={()=>chooseCategory('christmas')}>Scopri il pinguino di Natale</button></section>}
  <footer><strong>Place Card Studio</strong><span>{offline}<br/>Generazione sul tuo dispositivo · nessun invio dei nomi</span></footer>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
