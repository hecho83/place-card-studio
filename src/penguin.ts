import type {ManifoldToplevel,Manifold,CrossSection} from 'manifold-3d';
import type {Config,Point} from './types';
export type Own=<T extends Manifold|CrossSection>(x:T)=>T;
export type SolidPart=[string,string,Manifold];
// Profiles use X/Z coordinates; extrusion goes towards the viewer along -Y.
export function penguin(api:ManifoldToplevel,own:Own,c:Config,textProfile:CrossSection){
 const M=api.Manifold,C=api.CrossSection;
 const ellipse=(x:number,z:number,rx:number,rz:number,angle=0)=>own(own(own(own(C.circle(1,64)).scale([rx,rz])).rotate(angle)).translate([x,z]));
 const rect=(x:number,z:number,w:number,h:number)=>own(own(C.square([w,h])).translate([x-w/2,z-h/2]));
 const poly=(points:Point[])=>own(new C([points],'EvenOdd'));
 const add=(a:CrossSection,b:CrossSection)=>own(a.add(b));
 const sub=(a:CrossSection,b:CrossSection)=>own(a.subtract(b));
 const layer=(p:CrossSection,depth:number,backY:number)=>own(own(own(p.extrude(depth)).rotate([90,0,0])).translate([0,backY,0]));
 const cube=(size:[number,number,number],at:[number,number,number])=>own(own(M.cube(size)).translate(at));
 const rounded=(x:number,z:number,w:number,h:number,r:number)=>{
  let shape=add(rect(x,z,w-2*r,h),rect(x,z,w,h-2*r));
  for(const dx of [-1,1])for(const dz of [-1,1])shape=add(shape,ellipse(x+dx*(w/2-r),z+dz*(h/2-r),r,r));
  return shape;
 };
 let outline=add(ellipse(0,35,26,29),ellipse(0,68,23,20));
 outline=add(outline,ellipse(-25,38,7,18,-22));outline=add(outline,ellipse(25,38,7,18,22));
 outline=add(outline,rect(0,10,28,8));
 let body=layer(outline,4,2);
 const archPoints:Point[]=[];
 for(let i=0;i<=40;i++){const a=i*Math.PI/40;archPoints.push([25*Math.cos(a),68+25*Math.sin(a)]);}
 for(let i=40;i>=0;i--){const a=i*Math.PI/40;archPoints.push([22*Math.cos(a),68+22*Math.sin(a)]);}
 let red=add(poly(archPoints),ellipse(-24,69,7,10));red=add(red,ellipse(24,69,7,10));
 red=add(red,rounded(0,51,50,8,3));red=add(red,poly([[13,50],[27,38],[20,33],[8,48]]));
 let orange=add(ellipse(-13,10,10,4),ellipse(13,10,10,4));
 orange=add(orange,poly([[-5,65],[5,65],[0,59]]));
 const leftEye=sub(ellipse(-8,72,3.2,2.4),ellipse(-8,70.7,3.3,2.4));
 const rightEye=sub(ellipse(8,72,3.2,2.4),ellipse(8,70.7,3.3,2.4));
 const eyes=add(leftEye,rightEye);
 let white=add(ellipse(0,34,19,24),add(ellipse(-8,69,12,14),ellipse(8,69,12,14)));
 white=own(white.intersect(outline));
 // Colored surfaces share the same layer and never overlap in volume.
 white=sub(sub(sub(white,red),orange),eyes);orange=sub(orange,red);
 let whiteSolid=layer(white,1.1,-2);
 const redSolid=layer(red,1.1,-2),orangeSolid=layer(orange,1.1,-2),eyeSolid=layer(eyes,1.1,-2);
 let plaque=layer(rounded(0,28,62,16,3),3,-3.1);
 const name=own(layer(textProfile,0.8,-6.1).translate([0,0,28]));
 const fullBase=cube([80,30,6],[-40,-15,0]);let base=fullBase;
 const removable=c.mode==='removable',slotWidth=removable?20+2*c.clearance:0;
 if(removable){
  base=own(base.subtract(cube([slotWidth,4+2*c.clearance,4.2],[-slotWidth/2,-2-c.clearance,1.9])));
  body=own(body.add(cube([20,4,4],[-10,-2,2])));
  plaque=own(plaque.add(cube([12,3,3],[-6,-3.1,26.5])));
  const socket=cube([12+2*c.clearance,3.3,3+2*c.clearance],[-6-c.clearance,-3.11,26.5-c.clearance]);
  body=own(body.subtract(socket));whiteSolid=own(whiteSolid.subtract(socket));
 }
 const parts:SolidPart[]=[['basetta','#c12934',base],['targhetta','#fff1d9',plaque],['nome','#c12934',name],['corpo','#252c32',body],['viso-ventre','#fff1d9',whiteSolid],['sciarpa-cuffie','#c12934',redSolid],['becco-zampe','#ed982c',orangeSolid],['occhi','#252c32',eyeSolid]];
 return {parts,baseVolume:base.volume(),uncutVolume:fullBase.volume(),slotWidth,tenonWidth:removable?20:0};
}
