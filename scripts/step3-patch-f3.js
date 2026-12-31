const fs=require('fs');
const F3='app/store/[slug]/product/[id]/page.tsx';
let s=fs.readFileSync(F3,'utf8');
const b=s;
const ops=[
['root',/data-store-root\s+style=\{\{\s*backgroundColor\s*\}\}/g,'data-store-root style={{ backgroundColor, "--store-primary-raw": primaryColor, "--store-secondary-raw": secondaryColor } as any}',1],
['bar',/className="fixed bottom-0 left-0 right-0 p-4 border-t border-zinc-800 shadow-2xl z-50"\s+style=\{\{\s*backgroundColor\s*\}\}/g,'className="fixed bottom-0 left-0 right-0 p-4 border-t border-zinc-800 shadow-2xl z-50" style={{ backgroundColor: "var(--surface-0)" }}',1],
['cartbtn',/className="flex-1 md:flex-none flex items-center justify-center gap-2 text-zinc-950 font-bold text-base px-6 py-3\.5 rounded-xl hover:opacity-90 transition shadow-lg"\s+style=\{\{\s*backgroundColor:\s*secondaryColor\s*\}\}/g,'className="flex-1 md:flex-none flex items-center justify-center gap-2 store-secondary-bg font-bold text-base px-6 py-3.5 rounded-xl hover:opacity-90 transition shadow-lg"',1],
['wabtn',/className="flex-1 md:flex-none flex items-center justify-center gap-2 text-zinc-950 font-bold text-base px-8 py-3\.5 rounded-xl hover:opacity-90 transition shadow-lg"\s+style=\{\{\s*backgroundColor:\s*primaryColor\s*\}\}/g,'className="flex-1 md:flex-none flex items-center justify-center gap-2 store-primary-bg font-bold text-base px-8 py-3.5 rounded-xl hover:opacity-90 transition shadow-lg"',1]
];
for(const[n,re,r,exp]of ops){const m=(s.match(re)||[]).length;
if(m!==exp){console.error('ABORT',n,'expected',exp,'got',m);process.exit(1);}
s=s.replace(re,r);}
if(s!==b){fs.writeFileSync(F3,s);console.log('OK',F3);}
