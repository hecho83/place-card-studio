import {test,expect} from '@playwright/test';
import JSZip from 'jszip';import {readFile} from 'node:fs/promises';
import {XMLParser} from 'fast-xml-parser';
test('build statica: worker, font, rendering, download e offline',async({page,context,browserName},info)=>{
 const errors:string[]=[],bad:string[]=[],responses:{url:string;mime:string;coop:string|undefined;coep:string|undefined}[]=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(r.url());responses.push({url:r.url(),mime:r.headers()['content-type'],coop:r.headers()['cross-origin-opener-policy'],coep:r.headers()['cross-origin-embedder-policy']});});
 await page.goto('./');await expect(page.getByTestId('status')).toContainText('8 mesh valide',{timeout:30000});
 await page.getByLabel('Modello',{exact:true}).selectOption('technical');await page.getByRole('button',{name:'Genera geometrie'}).first().click();await expect(page.getByTestId('status')).toContainText('3 mesh valide');
 expect(JSON.parse((await page.getByTestId('diagnostics').textContent())!).mode).toBe('integrated');
 expect(await page.evaluate(()=>crossOriginIsolated)).toBe(false);expect(responses.some(r=>r.url.endsWith('.wasm')&&r.mime==='application/wasm')).toBe(true);expect(responses.some(r=>r.url.includes('geometry.worker-')&&['text/javascript','application/javascript'].includes(r.mime.split(';')[0].trim()))).toBe(true);expect(responses.some(r=>r.url.endsWith('.ttf')&&r.mime==='font/ttf')).toBe(true);expect(responses.every(r=>!r.coop&&!r.coep)).toBe(true);
 const canvas=page.locator('canvas');await expect(canvas).toBeVisible();await page.waitForTimeout(600);
 expect(await canvas.evaluate((el:HTMLCanvasElement)=>{const gl=el.getContext('webgl2');if(!gl)return false;const px=new Uint8Array(el.width*el.height*4);gl.readPixels(0,0,el.width,el.height,gl.RGBA,gl.UNSIGNED_BYTE,px);let red=0;for(let i=0;i<px.length;i+=4)if(px[i]>px[i+1]*1.4&&px[i]>px[i+2]*1.4)red++;return red>100;})).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.getByRole('button',{name:'Vista esplosa'}).click();await page.screenshot({path:test.info().outputPath('preview.png'),fullPage:true});
 for(const kind of ['3MF ·','ZIP ·','STL targhetta']){const event=page.waitForEvent('download');await page.getByRole('button',{name:new RegExp('Scarica '+kind)}).click();const d=await event;const path=await d.path();expect(path).toBeTruthy();const bytes=await readFile(path!);if(kind.startsWith('ZIP')){const z=await JSZip.loadAsync(bytes);expect(z.file('segnaposto.3mf')).not.toBeNull();await d.saveAs(info.outputPath('segnaposto.zip'));}else if(kind.startsWith('3MF')){const z=await JSZip.loadAsync(bytes);expect(z.file('3D/3dmodel.model')).not.toBeNull();await d.saveAs(info.outputPath('segnaposto.3mf'));}else expect(bytes.readUInt32LE(80)).toBeGreaterThan(0);}
 const integratedDownload=page.waitForEvent('download');await page.getByRole('button',{name:/Scarica 3MF/}).click();
 const integrated=await JSZip.loadAsync(await readFile((await(await integratedDownload).path())!));
 const xml=new XMLParser({ignoreAttributes:false}).parse(await integrated.file('3D/3dmodel.model')!.async('string')).model;
 expect(Math.min(...xml.resources.object[1].mesh.vertices.vertex.map((v:Record<string,string>)=>Number(v['@_z'])))).toBe(6);
 await page.getByLabel('Costruzione').selectOption('removable');await expect(page.getByRole('button',{name:/Scarica 3MF/})).toBeDisabled();
 await page.getByRole('button',{name:'Genera geometrie'}).first().click();await expect(page.getByTestId('status')).toContainText('3 mesh valide');
 let diagnostic=JSON.parse((await page.getByTestId('diagnostics').textContent())!);expect(diagnostic.mode).toBe('removable');expect(diagnostic.tenonWidth).toBe(20);
 await page.getByLabel('Costruzione').selectOption('integrated');await page.getByRole('button',{name:'Genera geometrie'}).first().click();await expect(page.getByTestId('status')).toContainText('3 mesh valide');
 diagnostic=JSON.parse((await page.getByTestId('diagnostics').textContent())!);expect(diagnostic.tenonWidth).toBe(0);expect(diagnostic.baseVolume).toBe(14400);
 await page.getByLabel('Nome',{exact:true}).fill('Élise');
 await expect(page.getByTestId('preview-notice')).toContainText('Modifiche non ancora applicate');
 await expect(page.getByRole('button',{name:/Scarica ZIP/})).toBeDisabled();
 await page.screenshot({path:info.outputPath('pending.png'),fullPage:true});
 await page.getByTestId('preview-notice').getByRole('button',{name:'Genera geometrie'}).click();await expect(page.getByTestId('status')).toContainText('3 mesh valide');
 await expect(page.getByTestId('preview-notice')).toHaveCount(0);await expect(page.getByRole('button',{name:/Scarica ZIP/})).toBeEnabled();
 await page.getByLabel('Sagoma SVG').setInputFiles({name:'shape.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0H100V40H0Z"/></svg>')});await page.getByRole('button',{name:'Genera geometrie'}).first().click();await expect(page.getByTestId('status')).toContainText('3 mesh valide');
 if(browserName==='chromium'){
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();await expect(page.getByTestId('status')).toContainText('8 mesh valide',{timeout:30000});await page.getByLabel('Nome',{exact:true}).fill('Offline');await page.getByRole('button',{name:'Genera geometrie'}).first().click();await expect(page.getByTestId('status')).toContainText('8 mesh valide');const event=page.waitForEvent('download');await page.getByRole('button',{name:/Scarica ZIP/}).click();expect((await event).suggestedFilename()).toBe('segnaposto.zip');await context.setOffline(false);
 }
 expect(errors).toEqual([]);expect(bad).toEqual([]);
 await info.attach('asset-evidence',{body:JSON.stringify(responses,null,2),contentType:'application/json'});
});
