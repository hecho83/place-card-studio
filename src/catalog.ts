export type CategoryId='christmas'|'easter'|'halloween'|'other';
export type ModelId='penguin'|'technical';
export const CATEGORIES:{id:CategoryId;name:string;symbol:string;description:string}[]=[
 {id:'christmas',name:'Natale',symbol:'✧',description:'Piccoli ospiti, grandi feste'},
 {id:'easter',name:'Pasqua',symbol:'❀',description:'La tavola di primavera'},
 {id:'halloween',name:'Halloween',symbol:'☾',description:'Una festa da brividi'},
 {id:'other',name:'Altre festività',symbol:'✺',description:'Occasioni da ricordare'},
];
export const MODELS:{id:ModelId;category:CategoryId|'lab';name:string;description:string;colors:string[]}[]=[
 {id:'penguin',category:'christmas',name:'Pinguino natalizio',description:'Cuffie rosse, sciarpa e un nome tutto tuo.',colors:['#252c32','#fff1d9','#c12934','#ed982c']},
 {id:'technical',category:'lab',name:'Targhetta tecnica',description:'Il campione originale per collaudare incastri e file.',colors:['#c12934','#fff1d9']},
];
