import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import type {Point} from './types';
export const SAMPLE='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-35 -11 70 22"><path d="M-35-11H35V11H-35Z"/></svg>';
export function svgContours(source:string):Point[][] {
 if(source.length>100000 || /<!DOCTYPE|<!ENTITY|<script|<image|<use|<foreignObject/i.test(source))throw Error('SVG: usare solo sagome vettoriali semplici, massimo 100 KB.');
 const data=new SVGLoader().parse(source);
 const contours=data.paths.flatMap(p=>SVGLoader.createShapes(p).flatMap(s=>[s.getPoints(16),...s.holes.map(h=>h.getPoints(16))]));
 if(!contours.length || contours.reduce((n,c)=>n+c.length,0)>10000)throw Error('SVG vuoto o troppo complesso.');
 const all=contours.flat(),xs=all.map(p=>p.x),ys=all.map(p=>p.y);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 if(x1===x0||y1===y0)throw Error('SVG senza area.');
 return contours.map(p=>p.map(v=>[(v.x-(x0+x1)/2)*70/(x1-x0),-(v.y-(y0+y1)/2)*22/(y1-y0)]));
}
