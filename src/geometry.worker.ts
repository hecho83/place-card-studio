import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import {generate} from './geometry';
import type {Config} from './types';
const ready=Module({locateFile:()=>wasmUrl}).then(api=>{api.setup();return api;});
let font:Promise<ArrayBuffer>|undefined;
self.onmessage=async(e:MessageEvent<{id:number;config:Config;fontUrl:string}>)=>{
 const {id,config,fontUrl}=e.data;
 try {font??=fetch(fontUrl).then(r=>{if(!r.ok)throw Error('Font HTTP '+r.status);return r.arrayBuffer();});
 const result=generate(await ready,await font,config);
 self.postMessage({id,result}, {transfer:result.bodies.flatMap(b=>[b.positions.buffer,b.indices.buffer])});
 }catch(error){self.postMessage({id,error:String(error)});}
};
