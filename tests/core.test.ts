import {beforeAll,describe,it,expect} from 'vitest';
import Module,{type ManifoldToplevel} from 'manifold-3d';
import {readFile} from 'node:fs/promises';
import JSZip from 'jszip';
import {XMLParser,XMLValidator} from 'fast-xml-parser';
import {generate} from '../src/geometry';
import {bundle,stl,threeMF} from '../src/export';
import type {Body,Config} from '../src/types';
let api:ManifoldToplevel,font:ArrayBuffer;
const config:Config={name:'Sofia',clearance:0.2,mode:'removable',contours:[[[-35,-11],[35,-11],[35,11],[-35,11]]]};
beforeAll(async()=>{api=await Module();api.setup();const b=await readFile('public/fonts/NotoSans.ttf');font=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);});
function valid(b:Body){
 expect(b.status).toBe('NoError');expect(b.volume).toBeGreaterThan(0);expect([...b.positions].every(Number.isFinite)).toBe(true);
 const edges=new Map<string,number[]>();let volume=0;
 for(let i=0;i<b.indices.length;i+=3){const ids=Array.from(b.indices.slice(i,i+3));const p=ids.map(n=>Array.from(b.positions.slice(3*n,3*n+3)));
 const [a,c,d]=p;const u=c.map((n,j)=>n-a[j]),v=d.map((n,j)=>n-a[j]);const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 expect(Math.hypot(...cross)).toBeGreaterThan(1e-8);
 volume+=(a[0]*(c[1]*d[2]-c[2]*d[1])+a[1]*(c[2]*d[0]-c[0]*d[2])+a[2]*(c[0]*d[1]-c[1]*d[0]))/6;
 for(let j=0;j<3;j++){const x=ids[j],y=ids[(j+1)%3];expect(x).toBeLessThan(b.positions.length/3);const key=[Math.min(x,y),Math.max(x,y)].join(',');edges.set(key,[...(edges.get(key)||[]),x<y?1:-1]);}}
 for(const directions of edges.values()){expect(directions).toHaveLength(2);expect(directions[0]+directions[1]).toBe(0);}expect(volume).toBeCloseTo(b.volume,1);
}
describe('kernel reale e output',()=>{
 it.each(['integrated','removable'] as const)('pinguino completo %s: mesh, materiali, incastri e assenza sovrapposizioni',async mode=>{
 const r=generate(api,font,{...config,model:'penguin',mode});
 expect(r.bodies).toHaveLength(8);expect(new Set(r.bodies.map(b=>b.color)).size).toBe(4);r.bodies.forEach(valid);
 const back=Math.max(...Array.from(r.bodies[1].positions).filter((_,i)=>i%3===1));expect(back).toBeCloseTo(mode==='integrated'?-3.1:-0.1,4);
 expect(r.bodies[0].volume).toBeCloseTo(mode==='integrated'?14400:14031.984,3);
 const allZ=r.bodies.flatMap(b=>Array.from(b.positions).filter((_,i)=>i%3===2));expect(Math.min(...allZ)).toBeCloseTo(0);expect(Math.max(...allZ)).toBeCloseTo(93);
 const solids=r.bodies.map(b=>new api.Manifold(new api.Mesh({numProp:3,vertProperties:b.positions,triVerts:b.indices})));
 try {solids.forEach(s=>expect(s.status()).toBe('NoError'));for(let i=0;i<solids.length;i++)for(let j=i+1;j<solids.length;j++){const overlap=solids[i].intersect(solids[j]);try{expect(overlap.status()).toBe('NoError');expect(overlap.volume(),r.bodies[i].name+' / '+r.bodies[j].name).toBeLessThan(0.01);}finally{overlap.delete();}}}finally{solids.forEach(s=>s.delete());}
 const mf=await JSZip.loadAsync(await threeMF(r.bodies));const model=new XMLParser({ignoreAttributes:false}).parse(await mf.file('3D/3dmodel.model')!.async('string')).model;
 expect(model.resources.basematerials.base).toHaveLength(4);expect(model.resources.object).toHaveLength(9);expect(model.resources.object[8].components.component).toHaveLength(8);
 const zip=await JSZip.loadAsync(await bundle(r.bodies));for(const b of r.bodies)expect(zip.file(b.name+'.stl')).not.toBeNull();
 });
 it('assieme integrato senza tenone e senza sede anche nei file esportati',async()=>{
 const r=generate(api,font,{...config,mode:'integrated'});r.bodies.forEach(valid);
 expect(r.bodies[0].volume).toBeCloseTo(14400,4);expect(r.bodies[1].volume).toBeCloseTo(70*22*3,4);
 expect(r.diagnostics.slotWidth).toBe(0);expect(r.diagnostics.tenonWidth).toBe(0);
 const zs=Array.from(r.bodies[1].positions).filter((_,i)=>i%3===2);expect(Math.min(...zs)).toBe(6);expect(Math.max(...zs)).toBe(9);
 const mf=await JSZip.loadAsync(await threeMF(r.bodies));const model=new XMLParser({ignoreAttributes:false}).parse(await mf.file('3D/3dmodel.model')!.async('string')).model;
 const exportedZ=model.resources.object[1].mesh.vertices.vertex.map((v:Record<string,string>)=>Number(v['@_z']));expect(Math.min(...exportedZ)).toBe(6);
 const zip=await JSZip.loadAsync(await bundle(r.bodies));const bytes=await zip.file('targhetta.stl')!.async('uint8array');const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 for(let i=0;i<dv.getUint32(80,true);i++)for(let j=0;j<3;j++)expect(dv.getFloat32(84+i*50+12+j*12+8,true)).toBeGreaterThanOrEqual(6);
 const removable=generate(api,font,config);expect(removable.bodies[1].volume).toBeCloseTo(4940,4);expect(Math.min(...Array.from(removable.bodies[1].positions).filter((_,i)=>i%3===2))).toBe(2);
 });
 it.each(['Sofia','Luca','Élise','BØ8','WWWWWWWWWWWWWWWWWWWWWWWW'])('mesh chiuse orientate: %s',name=>{const r=generate(api,font,{...config,name});r.bodies.forEach(valid);expect(r.diagnostics.baseVolume).toBeCloseTo(14400-(20.4*4.4*4.1),3);expect(r.diagnostics.slotWidth-r.diagnostics.tenonWidth).toBeCloseTo(0.4);});
 it('parametri invalidi e glifi mancanti',()=>{for(const name of ['', '😀'])expect(()=>generate(api,font,{...config,name})).toThrow();expect(()=>generate(api,font,{...config,clearance:0})).toThrow();});
 it('ripetizione senza solidi WASM trattenuti',()=>{for(let i=0;i<30;i++)expect(generate(api,font,{...config,clearance:0.1+(i%6)/10}).bodies).toHaveLength(3);});
 it('STL binario e ZIP/3MF multicorpo',async()=>{
 const r=generate(api,font,config);for(const b of r.bodies){const bytes=stl(b);const dv=new DataView(bytes.buffer);expect(dv.getUint32(80,true)).toBe(b.indices.length/3);expect(bytes.length).toBe(84+50*b.indices.length/3);}
 const zip=await JSZip.loadAsync(await bundle(r.bodies));for(const name of ['basetta.stl','targhetta.stl','nome.stl','segnaposto.3mf','LEGGIMI.txt'])expect(zip.file(name)).not.toBeNull();
 const mf=await JSZip.loadAsync(await threeMF(r.bodies));for(const file of ['[Content_Types].xml','_rels/.rels','3D/3dmodel.model'])expect(XMLValidator.validate(await mf.file(file)!.async('string'))).toBe(true);
 const model=new XMLParser({ignoreAttributes:false}).parse(await mf.file('3D/3dmodel.model')!.async('string')).model;
 expect(model['@_unit']).toBe('millimeter');expect(model.resources.basematerials.base).toHaveLength(2);expect(model.resources.object).toHaveLength(4);
 for(let i=0;i<3;i++){const o=model.resources.object[i];expect(o['@_pid']).toBe('1');expect(o.mesh.vertices.vertex).toHaveLength(r.bodies[i].positions.length/3);expect(o.mesh.triangles.triangle).toHaveLength(r.bodies[i].indices.length/3);}
 expect(model.resources.object[3].components.component).toHaveLength(3);expect(model.build.item['@_objectid']).toBe('5');
 });
});
