import JSZip from 'jszip';
import {Vector3} from 'three';
import type {Body} from './types';
export const xmlEscape=(s:string)=>s.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]!));
export function stl(b:Body):Uint8Array {
 const bytes=new Uint8Array(84+50*b.indices.length/3);const v=new DataView(bytes.buffer);v.setUint32(80,b.indices.length/3,true);
 const point=(i:number)=>new Vector3(...Array.from(b.positions.slice(i*3,i*3+3)) as [number,number,number]);
 for(let t=0;t<b.indices.length/3;t++){
 const p=[0,1,2].map(j=>point(b.indices[t*3+j]));const normal=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
 [normal,...p].flatMap(a=>a.toArray()).forEach((n,j)=>v.setFloat32(84+t*50+j*4,n,true));
 }return bytes;
}
export async function threeMF(bodies:Body[]):Promise<Uint8Array> {
 const z=new JSZip();
 z.file('[Content_Types].xml','<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>');
 z.file('_rels/.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>');
 const colors=[...new Set(bodies.map(b=>b.color))];
 const objects=bodies.map((b,i)=>{
 let vertices='',triangles='';
 for(let j=0;j<b.positions.length;j+=3)vertices+=`<vertex x="${b.positions[j]}" y="${b.positions[j+1]}" z="${b.positions[j+2]}"/>`;
 for(let j=0;j<b.indices.length;j+=3)triangles+=`<triangle v1="${b.indices[j]}" v2="${b.indices[j+1]}" v3="${b.indices[j+2]}"/>`;
 return `<object id="${i+2}" name="${xmlEscape(b.name)}" type="model" pid="1" pindex="${colors.indexOf(b.color)}"><mesh><vertices>${vertices}</vertices><triangles>${triangles}</triangles></mesh></object>`;
 }).join('');
 const assemblyId=bodies.length+2;
 z.file('3D/3dmodel.model',`<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="it-IT" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">Place Card Studio</metadata><resources><basematerials id="1">${colors.map((c,i)=>`<base name="Colore ${i+1}" displaycolor="${c.toUpperCase()}FF"/>`).join('')}</basematerials>${objects}<object id="${assemblyId}" type="model" name="Segnaposto"><components>${bodies.map((_,i)=>`<component objectid="${i+2}"/>`).join('')}</components></object></resources><build><item objectid="${assemblyId}"/></build></model>`);
 return z.generateAsync({type:'uint8array',compression:'DEFLATE'});
}
export async function bundle(bodies:Body[]):Promise<Uint8Array>{
 const z=new JSZip();for(const b of bodies)z.file(b.name+'.stl',stl(b));
 z.file('segnaposto.3mf',await threeMF(bodies));
 z.file('LEGGIMI.txt',`Unita: mm. Coordinate assemblate, piano XY, Z verticale. ${bodies.length} corpi e ${new Set(bodies.map(b=>b.color)).size} materiali base. STL senza colori. Targhetta STL senza nome, nome in un file separato. Per parti separate occorre orientare e posizionare le mesh sul piatto; non stampare lettere o dettagli sospesi. La presenza di tenoni e sedi dipende dalla modalita selezionata. Per il pinguino intercambiabile, corpo e dettagli formano il personaggio multicolore, targhetta e nome formano la targhetta; basetta separata. In stampa integrata valutare supporti e orientamento nello slicer. Nessun profilo stampante/AMS. Incastro fisico e stampa da verificare.`);
 return z.generateAsync({type:'uint8array',compression:'DEFLATE'});
}
export function download(bytes:Uint8Array,name:string,type:string){const url=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
