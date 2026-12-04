import {readdir,readFile,writeFile} from 'node:fs/promises';
import JSZip from 'jszip';
const zip=new JSZip();
const ignored=new Set(['node_modules','.git','test-results','playwright-report','work']);
async function add(dir=''){for(const entry of await readdir(dir||'.',{withFileTypes:true})){if(ignored.has(entry.name)||entry.name.endsWith('.log'))continue;const path=(dir?dir+'/':'')+entry.name;if(entry.isDirectory())await add(path);else zip.file('place-card-studio/'+path,await readFile(path));}}
await add();const path='../Place-Card-Studio-PoC.zip';await writeFile(path,await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}));console.log(path);
