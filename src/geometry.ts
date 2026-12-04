import type {ManifoldToplevel,Manifold, CrossSection} from 'manifold-3d';
import {parse} from 'opentype.js';
import {ShapePath} from 'three';
import type {Config,Result,Point} from './types';
import {penguin,type SolidPart} from './penguin';
export function generate(api:ManifoldToplevel,fontBytes:ArrayBuffer,c:Config):Result {
 if(c.mode!=='integrated'&&c.mode!=='removable')throw Error('Modalità di costruzione non valida.');
 const model=c.model??'technical';
 if(model!=='technical'&&model!=='penguin')throw Error('Modello non disponibile.');
 if(!c.name.trim() || c.name.length>24) throw Error('Inserire da 1 a 24 caratteri.');
 if(!Number.isFinite(c.clearance)||c.clearance<0.1||c.clearance>0.6) throw Error('Gioco ammesso: 0,1–0,6 mm per lato.');
 if(!c.contours.length || c.contours.flat().some(p=>p.some(n=>!Number.isFinite(n)))) throw Error('Sagoma SVG non valida.');
 const owned:(Manifold|CrossSection)[]=[];
 const own=<T extends Manifold|CrossSection>(x:T):T=>{owned.push(x);return x;};
 const M=api.Manifold;
 try {
 const font=parse(fontBytes);
 const chars=Array.from(c.name);
 if(chars.some(ch=>font.charToGlyphIndex(ch)===0)) throw Error('Il font non contiene uno dei caratteri richiesti.');
 const path=font.getPath(c.name,0,0,16); const sp=new ShapePath();
 for(const p of path.commands){switch(p.type){case 'M':sp.moveTo(p.x,-p.y);break;case 'L':sp.lineTo(p.x,-p.y);break;case 'Q':sp.quadraticCurveTo(p.x1,-p.y1,p.x,-p.y);break;case 'C':sp.bezierCurveTo(p.x1,-p.y1,p.x2,-p.y2,p.x,-p.y);break;case 'Z':sp.currentPath?.closePath();}}
 const polygons=sp.subPaths.map(p=>p.getPoints(12).map(v=>[v.x,v.y] as Point));
 const pts=polygons.flat();if(!pts.length)throw Error('Nome privo di geometria.');
 const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0]));
 const minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
 const scale=Math.min((model==='penguin'?52:60)/(maxX-minX),(model==='penguin'?9:14)/(maxY-minY));
 const centered=polygons.map(poly=>poly.map(([x,y])=>[(x-(minX+maxX)/2)*scale,(y-(minY+maxY)/2)*scale] as Point));
 const textCS=own(new api.CrossSection(centered,'EvenOdd'));
 let parts:SolidPart[],diagnostics:{baseVolume:number;uncutVolume:number;slotWidth:number;tenonWidth:number};
 if(model==='penguin'){
 const built=penguin(api,own,c,textCS);parts=built.parts;diagnostics={baseVolume:built.baseVolume,uncutVolume:built.uncutVolume,slotWidth:built.slotWidth,tenonWidth:built.tenonWidth};
 }else{
 const text=own(own(textCS.extrude(0.8)).translate([0,0,9]));
 const raw=own(M.cube([80,30,6])); const baseBlock=own(raw.translate([-40,-15,0]));
 const removable=c.mode==='removable';
 const slotWidth=removable?20+2*c.clearance:0;
 let base=baseBlock;
 const plaqueCS=own(new api.CrossSection(c.contours,'EvenOdd'));
 const plate=own(own(plaqueCS.extrude(3)).translate([0,0,6]));
 let plaque=plate;
 if(removable){
 const cutter=own(own(M.cube([slotWidth,4+2*c.clearance,4.2])).translate([-slotWidth/2,-2-c.clearance,1.9]));
 base=own(baseBlock.subtract(cutter));
 const tenon=own(own(M.cube([20,4,4])).translate([-10,-2,2]));
 plaque=own(plate.add(tenon));
 }
 parts=[['basetta','#c12934',base],['targhetta','#fff1d9',plaque],['nome','#c12934',text]];
 diagnostics={baseVolume:base.volume(),uncutVolume:baseBlock.volume(),slotWidth,tenonWidth:removable?20:0};
 }
 const bodies=parts.map(([name,color,solid])=>{
 const s=solid as Manifold;if(s.status()!=='NoError'||s.volume()<=0)throw Error('Solido non valido: '+name);
 const mesh=s.getMesh();const positions=new Float32Array(mesh.numVert*3);
 for(let i=0;i<mesh.numVert;i++)for(let j=0;j<3;j++)positions[i*3+j]=mesh.vertProperties[i*mesh.numProp+j];
 return {name:name as string,color:color as string,positions,indices:new Uint32Array(mesh.triVerts),volume:s.volume(),status:s.status()};
 });
 return {bodies,diagnostics:{model,mode:c.mode,...diagnostics,sharedMemory:false,glyphs:chars.length}};
 } finally {for(const x of owned.reverse())x.delete();}
}
