import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import JSZip from 'jszip';
import {XMLParser} from 'fast-xml-parser';
test('categorie e pinguino completo: due costruzioni e file reali',async({page},info)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./');await expect(page.getByTestId('status')).toContainText('8 mesh valide',{timeout:30000});
 await expect(page.getByRole('heading',{name:'Pinguino natalizio',exact:true})).toBeVisible();
 await expect(page.getByLabel('4 colori')).toBeVisible();
 await page.getByRole('button',{name:'Fronte',exact:true}).click();await page.waitForTimeout(500);
 await page.screenshot({path:info.outputPath('pinguino.png'),fullPage:true});
 for(const mode of ['integrated','removable']){
  if(mode==='removable'){await page.getByLabel('Costruzione').selectOption(mode);await expect(page.getByRole('button',{name:/Scarica 3MF/})).toBeDisabled();await page.getByRole('button',{name:'Genera geometrie'}).first().click();await expect(page.getByTestId('status')).toContainText('8 mesh valide');}
  const event=page.waitForEvent('download');await page.getByRole('button',{name:/Scarica 3MF/}).click();const file=await event;const z=await JSZip.loadAsync(await readFile((await file.path())!));
  const model=new XMLParser({ignoreAttributes:false}).parse(await z.file('3D/3dmodel.model')!.async('string')).model;
  expect(model.resources.basematerials.base).toHaveLength(4);expect(model.resources.object).toHaveLength(9);
  const back=Math.max(...model.resources.object[1].mesh.vertices.vertex.map((v:Record<string,string>)=>Number(v['@_y'])));expect(back).toBeCloseTo(mode==='integrated'?-3.1:-.1,4);
  await file.saveAs(info.outputPath('pinguino-'+mode+'.3mf'));
 }
 await page.getByRole('button',{name:'Retro',exact:true}).click();await page.waitForTimeout(300);await page.screenshot({path:info.outputPath('retro-incastri.png'),fullPage:true});
 for(const name of ['Pasqua','Halloween','Altre festività']){await page.getByRole('navigation',{name:'Festività'}).getByRole('button',{name:new RegExp(name)}).click();await expect(page.getByText('I prossimi segnaposto nascono qui.')).toBeVisible();await expect(page.locator('canvas')).toHaveCount(0);await expect(page.getByRole('button',{name:/Scarica 3MF/})).toHaveCount(0);}
 await page.getByRole('button',{name:'Scopri il pinguino di Natale'}).click();await page.getByRole('button',{name:'Genera geometrie'}).first().click();await expect(page.getByTestId('status')).toContainText('8 mesh valide');
 expect(errors).toEqual([]);
});
