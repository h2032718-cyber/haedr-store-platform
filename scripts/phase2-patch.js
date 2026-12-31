const fs=require('fs');
function patch(file, ops){
  let s=fs.readFileSync(file,'utf8'); const b=s;
  for(const [name, re, rep, exp] of ops){
    const m=(s.match(re)||[]).length;
    if(m!==exp){ console.error('ABORT', file, name, 'expected', exp, 'got', m); process.exit(1); }
    s=s.replace(re, rep);
  }
  if(s!==b){ fs.writeFileSync(file,s); console.log('OK', file); } else console.log('NOCHANGE', file);
}
patch('app/store/[slug]/page.tsx', [
  ['grad', /radial-gradient\(ellipse at top, \$\{primaryColor\}, transparent 60%\)/g, 'radial-gradient(ellipse at top, var(--store-primary-raw), transparent 60%)', 1],
  ['logo', /w-24 h-24 mx-auto rounded-full mb-4/g, 'w-20 h-20 md:w-24 md:h-24 mx-auto rounded-full mb-5', 1],
  ['hdr', /relative px-6 pt-10 pb-8 text-center border-b border-zinc-800\/60/g, 'relative px-6 pt-12 pb-10 text-center border-b border-zinc-800/60', 1],
  ['h1', /text-3xl md:text-4xl font-bold mb-2 tracking-tight store-primary-text/g, 'text-3xl md:text-4xl font-bold mb-3 tracking-tight leading-tight store-primary-text', 1],
  ['main', /<main className="max-w-6xl mx-auto px-4 mt-8">/g, '<main className="max-w-6xl mx-auto px-4 mt-10">', 1]
]);
patch('components/ProductList.tsx', [
  ['imgbox', /className="h-56 overflow-hidden bg-zinc-950 relative block"/g, 'className="aspect-square overflow-hidden bg-zinc-950 relative block"', 1],
  ['card', /className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-zinc-700 transition-all group flex flex-col"/g, 'className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-zinc-700 hover:shadow-xl hover:shadow-black/20 transition-all group flex flex-col"', 1],
  ['gimg', /alt=\{product\.name\}(\s+)className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/g, 'alt={product.name}$1loading="lazy"$1decoding="async"$1className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"', 1],
  ['limg', /alt=\{product\.name\}(\s+)className="absolute inset-0 w-full h-full object-cover"/g, 'alt={product.name}$1loading="lazy"$1decoding="async"$1className="absolute inset-0 w-full h-full object-cover"', 1]
]);
patch('app/store/[slug]/product/[id]/page.tsx', [
  ['sticky', /className="fixed bottom-0 left-0 right-0 p-4 border-t border-zinc-800 shadow-2xl z-50" style=\{\{ backgroundColor: "var\(--surface-0\)" \}\}/g, 'className="fixed bottom-0 left-0 right-0 p-4 border-t border-zinc-800/80 shadow-2xl z-50" style={{ backgroundColor: "var(--surface-0)", paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}', 1],
  ['desc', /className="border-t border-zinc-800 pt-6"/g, 'className="border-t border-zinc-800/70 pt-6"', 1]
]);
