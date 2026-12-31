const fs=require('fs');
const F='app/store/[slug]/admin/page.tsx';
let s=fs.readFileSync(F,'utf8');
function rep(name,re,to){
  const m=(s.match(re)||[]).length;
  if(m<1){console.error('ABORT',name,'no match');process.exit(1);}
  s=s.replace(re,to);
  console.log('OK',name,'x'+m);
}
rep('root', /data-store-root\s+className="min-h-screen text-zinc-50 p-4 md:p-8 font-sans"\s+dir="rtl"\s+style=\{\{\s*backgroundColor\s*\}\}/g,
 'data-store-root className="min-h-screen text-zinc-50 p-4 md:p-8 font-sans" dir="rtl" style={{ backgroundColor, "--store-primary-raw": primaryColor, "--store-secondary-raw": secondaryColor } as any}');
rep('logoBorder', /className="w-12 h-12 rounded-full object-cover shrink-0"\s+style=\{\{\s*border:\s*`2px solid \$\{primaryColor\}`\s*\}\}/g,
 'className="w-12 h-12 rounded-full object-cover shrink-0 store-primary-border" style={{ borderWidth: "2px", borderStyle: "solid" }}');
rep('initial', /className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-zinc-950 font-bold text-lg"\s+style=\{\{\s*backgroundColor:\s*primaryColor\s*\}\}/g,
 'className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 font-bold text-lg store-primary-bg"');
rep('nameH1', /className="text-xl md:text-2xl font-bold truncate"\s+style=\{\{\s*color:\s*primaryColor\s*\}\}/g,
 'className="text-xl md:text-2xl font-bold truncate store-primary-text"');
rep('statTint', /className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"\s+style=\{\{\s*backgroundColor:\s*`\$\{primaryColor\}20`,\s*border:\s*`1px solid \$\{primaryColor\}40`,\s*color:\s*primaryColor,\s*\}\}/g,
 'className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 store-primary-tint"');
rep('visitorNum', /className="text-3xl font-bold font-mono mt-0\.5"\s+style=\{\{\s*color:\s*primaryColor\s*\}\}/g,
 'className="text-3xl font-bold font-mono mt-0.5 store-primary-text"');
rep('wishH2', /className="text-base font-semibold mb-3 flex items-center gap-2"\s+style=\{\{\s*color:\s*secondaryColor\s*\}\}/g,
 'className="text-base font-semibold mb-3 flex items-center gap-2 store-secondary-text"');
rep('heart', /<Heart className="w-5 h-5" style=\{\{\s*fill:\s*secondaryColor\s*\}\} \/>/g,
 '<Heart className="w-5 h-5 store-secondary-fill" />');
rep('likeBadge', /className="px-2 py-0\.5 rounded-md text-xs shrink-0 font-mono"\s+style=\{\{\s*backgroundColor:\s*`\$\{secondaryColor\}20`,\s*color:\s*secondaryColor,\s*border:\s*`1px solid \$\{secondaryColor\}40`,\s*\}\}/g,
 'className="px-2 py-0.5 rounded-md text-xs shrink-0 font-mono store-secondary-tint"');
rep('ordersH2', /className="text-lg font-semibold mb-4 flex items-center gap-2"\s+style=\{\{\s*color:\s*primaryColor\s*\}\}/g,
 'className="text-lg font-semibold mb-4 flex items-center gap-2 store-primary-text"');
rep('orderNum', /className="font-mono font-bold"\s+style=\{\{\s*color:\s*primaryColor\s*\}\}/g,
 'className="font-mono font-bold store-primary-text"');
fs.writeFileSync(F,s);
console.log('WROTE',F);
const left=(s.match(/style=\{\{[^}]*\b(primaryColor|secondaryColor)\b[^}]*\}\}/g)||[]);
console.log('REMAINING_INLINE',left.length);
