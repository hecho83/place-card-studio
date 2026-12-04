import type {ModelId} from './catalog';
export type Point=[number,number];
export type Mode='integrated'|'removable';
export interface Config {name:string; clearance:number; contours:Point[][];mode:Mode;model?:ModelId}
export interface Body {name:string;color:string;positions:Float32Array;indices:Uint32Array;volume:number;status:string}
export interface Result {bodies:Body[];diagnostics:{model:ModelId;mode:Mode;baseVolume:number;uncutVolume:number;slotWidth:number;tenonWidth:number;sharedMemory:boolean;glyphs:number}}
