const fs=require('fs');
const F='components/ChatWidget.tsx';
let s=fs.readFileSync(F,'utf8');
const b=s;
const ops=[
['toggle',/className="fixed bottom-6 left-6 text-zinc-950 p-4 rounded-full shadow-2xl hover:scale-105 transition-transform z-50 flex items-center justify-center"\s+style=\{\{\s*backgroundColor:\s*primaryColor\s*\}\}/g,'className="fixed bottom-6 left-6 p-4 rounded-full shadow-2xl hover:scale-105 transition-transform z-50 flex items-center justify-center store-primary-bg"\n      style={{ "--store-primary-raw": primaryColor } as any}',1],
['submit',/className="shrink-0 whitespace-nowrap text-zinc-950 px-3 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-1\.5"\s+style=\{\{\s*backgroundColor:\s*primaryColor\s*\}\}/g,'className="shrink-0 whitespace-nowrap px-3 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-1.5 store-primary-bg"\n          style={{ "--store-primary-raw": primaryColor } as any}',1]
];
for(const[n,re,r,exp]of ops){const m=(s.match(re)||[]).length;if(m!==exp){console.error('ABORT',n,'expected',exp,'got',m);process.exit(1);}s=s.replace(re,r);}
if(s!==b){fs.writeFileSync(F,s);console.log('OK',F);}
