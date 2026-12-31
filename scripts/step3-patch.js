const fs=require('fs');
const F1='components/ProductList.tsx';
const F2='app/store/[slug]/page.tsx';
const F3='app/store/[slug]/product/[id]/page.tsx';
function P(f,ops){let s=fs.readFileSync(f,'utf8');const b=s;
for(const[n,re,r,exp]of ops){const m=(s.match(re)||[]).length;
if(m!==exp){console.error('ABORT',f,n,'expected',exp,'got',m);return 0;}
s=s.replace(re,r);}
if(s===b){console.log('NOCHANGE',f);return 1;}
fs.writeFileSync(f,s);console.log('OK',f);return 1;}
const O1=[
['cond',/style=\{\{\s*backgroundColor:[^}]*\?[^}]*primary[^}]*\}\}\s*\n?/g,'',5],
['uncond',/style=\{\{\s*backgroundColor:\s*primary\s*\}\}/g,'',2],
['pillcls',/text-zinc-950 border-transparent/g,'store-primary-bg border-transparent',5],
['cartcls',/className="p-2 rounded-lg text-zinc-950 hover:opacity-90 transition"/g,'className="p-2 rounded-lg store-primary-bg hover:opacity-90 transition"',1],
['inqcls',/className="flex items-center gap-1\.5 text-zinc-950 px-3 py-2 rounded-lg transition text-xs font-bold hover:opacity-90"/g,'className="flex items-center gap-1.5 store-primary-bg px-3 py-2 rounded-lg transition text-xs font-bold hover:opacity-90"',1]
];

const O2=[
['root',/style=\{\{\s*backgroundColor\s*\}\}/g,'style={{ backgroundColor, "--store-primary-raw": primaryColor, "--store-secondary-raw": secondaryColor } as any}',1],
['h1',/className="text-3xl md:text-4xl font-bold mb-2 tracking-tight"\s*style=\{\{\s*color:\s*primaryColor\s*\}\}/g,'className="text-3xl md:text-4xl font-bold mb-2 tracking-tight store-primary-text"',1],
['logoclr',/className="w-24 h-24 mx-auto rounded-full mb-4 object-cover shadow-lg bg-white"/g,'className="w-24 h-24 mx-auto rounded-full mb-4 object-cover shadow-lg bg-white store-primary-border"',1],
['logobd',/style=\{\{\s*border:\s*`3px solid \$\{primaryColor\}`\s*\}\}/g,'style={{ borderWidth: "3px", borderStyle: "solid" }}',1],
['h2',/className="text-2xl font-bold mb-6 border-r-4 pr-3"\s*style=\{\{\s*borderColor:\s*secondaryColor\s*\}\}/g,'className="text-2xl font-bold mb-6 border-r-4 pr-3 store-secondary-border"',1],
['eye',/className="w-3\.5 h-3\.5"\s*style=\{\{\s*color:\s*primaryColor\s*\}\}/g,'className="w-3.5 h-3.5 store-primary-text"',1],
['vcnt',/className="font-mono"\s*style=\{\{\s*color:\s*primaryColor\s*\}\}/g,'className="font-mono store-primary-text"',1]
];
const O3=[
['root',/data-store-root\s+style=\{\{\s*backgroundColor\s*\}\}/g,'data-store-root style={{ backgroundColor, "--store-primary-raw": primaryColor, "--store-secondary-raw": secondaryColor } as any}',1],
['bar',/className="fixed bottom-0 left-0 right-0 p-4 border-t border-zinc-800 shadow-2xl z-50" style=\{\{\s*backgroundColor\s*\}\}/g,'className="fixed bottom-0 left-0 right-0 p-4 border-t border-zinc-800 shadow-2xl z-50" style={{ backgroundColor: "var(--surface-0)" }}',1],
['cartbtn',/className="flex-1 md:flex-none flex items-center justify-center gap-2 text-zinc-950 font-bold text-base px-6 py-3\.5 rounded-xl hover:opacity-90 transition shadow-lg" style=\{\{\s*backgroundColor:\s*secondaryColor\s*\}\}/g,'className="flex-1 md:flex-none flex items-center justify-center gap-2 store-secondary-bg font-bold text-base px-6 py-3.5 rounded-xl hover:opacity-90 transition shadow-lg"',1],
['wabtn',/className="flex-1 md:flex-none flex items-center justify-center gap-2 text-zinc-950 font-bold text-base px-8 py-3\.5 rounded-xl hover:opacity-90 transition shadow-lg" style=\{\{\s*backgroundColor:\s*primaryColor\s*\}\}/g,'className="flex-1 md:flex-none flex items-center justify-center gap-2 store-primary-bg font-bold text-base px-8 py-3.5 rounded-xl hover:opacity-90 transition shadow-lg"',1]
];
const r1=P(F1,O1),r2=P(F2,O2),r3=P(F3,O3);
console.log('RESULT',{r1,r2,r3});
