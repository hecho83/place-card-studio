import {useEffect,useRef} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import type {Body} from './types';
export function Viewer({bodies,exploded,view='perspective'}:{bodies:Body[];exploded:boolean;view?:'perspective'|'front'|'back'}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
 const el=ref.current!;let renderer:T.WebGLRenderer;
 try{renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});}catch{el.textContent='WebGL non disponibile su questo dispositivo.';return;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));el.replaceChildren(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','Anteprima 3D interattiva');
 const scene=new T.Scene();scene.background=new T.Color('#e6ebe7');
 const camera=new T.PerspectiveCamera(38,1,0.1,1000);camera.up.set(0,0,1);camera.position.set(65,-90,105);
 const controls=new OrbitControls(camera,renderer.domElement);
 scene.add(new T.HemisphereLight(0xffffff,0x69766e,3));const light=new T.DirectionalLight(0xffffff,3);light.position.set(-30,-50,90);scene.add(light);
 const figure=bodies.length>3;
 const meshes=bodies.map((b,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(b.positions,3));g.setIndex(new T.BufferAttribute(b.indices,1));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:b.color,roughness:0.6,flatShading:true}));if(exploded){if(figure){m.position.z=i===0?0:12;m.position.y=({targhetta:-24,nome:-28,'viso-ventre':-4,'sciarpa-cuffie':-8,'becco-zampe':-12,occhi:-16} as Record<string,number>)[b.name]||0;}else m.position.z=i*13;}scene.add(m);return m;});
 const bounds=new T.Box3();meshes.forEach(m=>bounds.expandByObject(m));
 const center=meshes.length?bounds.getCenter(new T.Vector3()):new T.Vector3();
 const size=meshes.length?bounds.getSize(new T.Vector3()):new T.Vector3(80,30,10);
 const direction=view==='front'?new T.Vector3(0,-1,figure?0:.9):view==='back'?new T.Vector3(0,1,figure?0:.9):new T.Vector3(figure?.25:.6,-1,figure?.3:1);
 const resize=()=>{const {width,height}=el.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;const fit=Math.max(size.z,size.x/camera.aspect,size.y,30);const distance=fit/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)))*1.4;camera.position.copy(center).add(direction.clone().normalize().multiplyScalar(distance));controls.target.copy(center);controls.update();camera.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(el);resize();renderer.setAnimationLoop(()=>renderer.render(scene,camera));
 return()=>{ro.disconnect();renderer.setAnimationLoop(null);controls.dispose();meshes.forEach(m=>{m.geometry.dispose();m.material.dispose();});renderer.dispose();el.replaceChildren();};
 },[bodies,exploded,view]);return <div className="viewer" ref={ref}/>;
}
