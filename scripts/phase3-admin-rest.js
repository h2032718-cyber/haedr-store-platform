const fs=require('fs');
const F='app/store/[slug]/admin/page.tsx';
let s=fs.readFileSync(F,'utf8');
function rep(name,re,to,exp){
  const m=(s.match(re)||[]).length;
  if(m!==exp){console.error('ABORT',name,'expected',exp,'got',m);process.exit(1);}
  s=s.replace(re,to);console.log('OK',name,'x'+m);
}
rep('loader', /<Loader2 className="w-8 h-8 animate-spin" style=\{\{ color: primaryColor \}\} \/>/g,
 '<Loader2 className="w-8 h-8 animate-spin store-primary-text" />',1);
rep('copyBtn', /className="px-3 py-1\.5 rounded-lg text-xs font-semibold text-zinc-950 hover:opacity-90 transition"\s+style=\{\{\s*backgroundColor:\s*secondaryColor\s*\}\}/g,
 'className="px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition store-secondary-bg"',1);
rep('submitFull', /className="w-full text-zinc-950 font-bold p-2\.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"\s+style=\{\{\s*backgroundColor:\s*primaryColor\s*\}\}/g,
 'className="w-full font-bold p-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50 store-primary-bg"',3);
rep('submitShrink', /className="shrink-0 whitespace-nowrap text-zinc-950 font-bold px-5 py-2\.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"\s+style=\{\{\s*backgroundColor:\s*primaryColor\s*\}\}/g,
 'className="shrink-0 whitespace-nowrap font-bold px-5 py-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50 store-primary-bg"',1);
rep('h2Primary', /className="text-lg font-semibold flex items-center gap-2"\s+style=\{\{\s*color:\s*primaryColor\s*\}\}/g,
 'className="text-lg font-semibold flex items-center gap-2 store-primary-text"',2);
rep('faqP', /<p className="font-semibold" style=\{\{ color: primaryColor \}\}>/g,
 '<p className="font-semibold store-primary-text">',1);
rep('hoursSubmit', /className="w-full py-2\.5 rounded-lg font-bold text-zinc-950 hover:opacity-90 transition disabled:opacity-50"\s+style=\{\{\s*backgroundColor:\s*primaryColor\s*\}\}/g,
 'className="w-full py-2.5 rounded-lg font-bold hover:opacity-90 transition disabled:opacity-50 store-primary-bg"',1);
fs.writeFileSync(F,s);
console.log('WROTE',F);
const left=(s.match(/style=\{\{[^}]*\b(primaryColor|secondaryColor)\b[^}]*\}\}/g)||[]);
console.log('REMAINING_INLINE',left.length);
if(left.length>0) left.forEach(x=>console.log('LEFT:',x.slice(0,120)));
