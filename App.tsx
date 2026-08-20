
import React, { useState, useEffect, useRef } from "react";
import { ExternalLink, Link2, Globe, ChevronDown, Trash2, Upload, X, Info, Shield, Copy, Download, Shuffle, FileText, Wand2 } from "lucide-react";

const LANGS = [
  {code:'en', native:'English', flag:'🇺🇸'},{code:'fr', native:'Français', flag:'🇫🇷'},{code:'es', native:'Español', flag:'🇪🇸'},{code:'de', native:'Deutsch', flag:'🇩🇪'},{code:'it', native:'Italiano', flag:'🇮🇹'},{code:'pt', native:'Português', flag:'🇵🇹'},{code:'nl', native:'Nederlands', flag:'🇳🇱'},{code:'pl', native:'Polski', flag:'🇵🇱'},{code:'ru', native:'Русский', flag:'🇷🇺'},{code:'tr', native:'Türkçe', flag:'🇹🇷'},{code:'ar', native:'العربية', flag:'🇸🇦'},{code:'hi', native:'हिन्दी', flag:'🇮🇳'},{code:'zh', native:'中文', flag:'🇨🇳'},{code:'ja', native:'日本語', flag:'🇯🇵'},{code:'ko', native:'한국어', flag:'🇰🇷'},{code:'id', native:'Indonesia', flag:'🇮🇩'},{code:'vi', native:'Tiếng Việt', flag:'🇻🇳'},{code:'th', native:'ไทย', flag:'🇹🇭'},{code:'el', native:'Ελληνικά', flag:'🇬🇷'},{code:'sv', native:'Svenska', flag:'🇸🇪'},{code:'ro', native:'Română', flag:'🇷🇴'},{code:'uk', native:'Українська', flag:'🇺🇦'},{code:'cs', native:'Čeština', flag:'🇨🇿'},{code:'da', native:'Dansk', flag:'🇩🇰'},
] as const;
type Lang = typeof LANGS[number]['code'];

const DICT: any = {
  en: {
    heroTitle:"Open Multiple URLs in One Click",
    heroSub:"Paste any text — we extract URLs automatically and open them instantly. No delay.",
    heroYoutube:"Open Multiple YouTube Links at Once",
    subYoutube:"Paste YouTube video links, shorts, or playlist URLs and open all videos instantly. Perfect for research, music, education.",
    heroGoogle:"Open Multiple Google Search Results at Once",
    subGoogle:"Copy Google results or any search page, paste here, we extract links and open them all.",
    openAll:"Open All URLs", validate:"Validate", clear:"Clear", importBtn:"Import TXT/CSV", extractBtn:"Extract URLs from Text", copyAll:"Copy All", exportCsv:"Export CSV", shuffle:"Shuffle", total:"Total", valid:"Valid", invalid:"Invalid", domains:"Domains",
    emptyTitle:"Paste anything — text, paragraph, list — we extract URLs automatically.",
    emptySub:"Example: 'Check these: https://google.com and https://youtube.com/watch?v=xyz'",
    navHome:"Home", navYoutube:"YouTube", navGoogle:"Google Results", navPrivacy:"Privacy", navTerms:"Terms", navBlog:"Blog",
    popupTitle:"How to Allow Pop-ups", popupSub:"If browser blocked:", chrome:"Chrome / Edge", firefox:"Firefox", safari:"Safari", tip:"Instant zero-delay opening.", opened:"Opened", blocked:"blocked", allowMsg:"Allow pop-ups.", openRemaining:"Open Remaining", immediate:"Immediate",
  },
  fr: {
    heroTitle:"Ouvrir Plusieurs URLs en Un Clic",
    heroSub:"Collez n'importe quel texte — nous extrayons les URLs automatiquement.",
    heroYoutube:"Ouvrir Plusieurs Liens YouTube à la Fois",
    subYoutube:"Collez des liens YouTube et ouvrez toutes les vidéos instantanément.",
    heroGoogle:"Ouvrir Plusieurs Résultats Google à la Fois",
    subGoogle:"Copiez les résultats Google et ouvrez-les tous.",
    openAll:"Ouvrir Toutes les URLs", validate:"Valider", clear:"Effacer", importBtn:"Importer", extractBtn:"Extraire les URLs", copyAll:"Copier Tout", exportCsv:"Exporter CSV", shuffle:"Mélanger", total:"Total", valid:"Valides", invalid:"Invalides", domains:"Domaines",
    emptyTitle:"Collez n'importe quel texte, nous extrayons les URLs.", emptySub:"Exemple: texte avec https://google.com dedans",
    navHome:"Accueil", navYoutube:"YouTube", navGoogle:"Résultats Google", navPrivacy:"Confidentialité", navTerms:"Conditions", navBlog:"Blog",
    popupTitle:"Comment Autoriser les Pop-ups", popupSub:"Si bloqué:", chrome:"Chrome", firefox:"Firefox", safari:"Safari", tip:"Ouverture immédiate.", opened:"Ouvert", blocked:"bloqués", allowMsg:"Autorisez.", openRemaining:"Ouvrir le Reste", immediate:"Immédiat",
  },
};

for(const l of LANGS){ if(!DICT[l.code]) DICT[l.code]=DICT.en; else {for(const k in DICT.en){ if(!DICT[l.code][k]) DICT[l.code][k]=DICT.en[k]; }} }

function clean(s:string){
  let t=s.trim(); if(!t) return "";
  t=t.replace(/[​-‌‍﻿ ]/g,"").trim();
  let p=""; while(p!==t){p=t; t=t.replace(/^["'“”‘’`<\[(]+/,"").replace(/["'“”‘’`>\])]+$/,"").trim();}
  while(t.length>1){
    const last=t[t.length-1];
    if([",",";",":","!",")","]","}",'"',"'","`"].includes(last)) t=t.slice(0,-1);
    else if(last==="."){if(t.endsWith("..")) break; const w=t.slice(0,-1); if(w.includes(".")){t=w; continue;} break;}
    else break;
  }
  return t.trim();
}
function normalize(input:string){
  const tr=input.trim(); if(!tr) return tr;
  if(/^https?:\/\//i.test(tr)) return tr;
  if(tr.includes(".") && !tr.includes(" ")) return "https://"+tr;
  return tr;
}
function validateUrl(url:string){
  try{const u=new URL(url); if(u.protocol!=="http:" && u.protocol!=="https:") return {valid:false, norm:url}; return {valid:true, norm:url};}catch{return {valid:false, norm:url};}
}
function getDomain(url:string){try{return new URL(url).hostname.replace(/^www\./,"");}catch{return "";}}
// Extract URLs from any text using regex - core feature
function extractUrlsFromText(text:string): string[]{
  const urlRegex = /(https?:\/\/[^\s<>"'\]\\]+|www\.[^\s<>"'\]\\]+|[a-zA-Z0-9-]+\.[a-z]{2,}(?:\/[^\s<>"'\]\\]*)?)/gi;
  const matches = text.match(urlRegex) || [];
  // Clean and filter
  return matches.map(m=>clean(m)).filter(m=>m.length>3);
}
type Item = {id:string; normalized:string; valid:boolean; domain:string; original:string;};

export default function App(){
  const [lang, setLang] = useState<Lang>('en');
  const [showLang, setShowLang] = useState(false);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<'home'|'youtube'|'google'|'privacy'|'terms'|'blog'>('home');
  const [input, setInput] = useState('');
  const [parsed, setParsed] = useState<Item[]>([]);
  const [last, setLast] = useState<{opened:number, blocked:number, remaining:string[]}|null>(null);
  const [toast, setToast] = useState<string|null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const t = (k:string)=> DICT[lang]?.[k] || DICT.en[k] || k;

  useEffect(()=>{const s=localStorage.getItem('omu-lang') as Lang; if(s) setLang(s); const d=localStorage.getItem('omu-dark'); if(d) setDark(d==='true');},[]);
  useEffect(()=>{localStorage.setItem('omu-lang', lang);},[lang]);
  useEffect(()=>{localStorage.setItem('omu-dark', String(dark)); document.documentElement.classList.toggle('dark', dark);},[dark]);

  const getItems = (raw:string)=>{
    // NEW: Extract URLs from any text
    const extracted = extractUrlsFromText(raw);
    let items: Item[] = extracted.map((r,i)=>{const cl=clean(r); const norm=normalize(cl); const v=validateUrl(norm); return {id:`${i}-${Date.now()}`, normalized:v.norm, valid:v.valid, domain:v.valid?getDomain(v.norm):"", original:r};});
    const seen=new Map(); const uniq:Item[]=[]; for(const it of items){const k=it.normalized.toLowerCase(); if(!seen.has(k)){seen.set(k,true); uniq.push(it);}}
    return uniq;
  };

  const handleExtract = ()=>{
    const items=getItems(input);
    setParsed(items);
    setLast(null);
    setToast(`Extracted ${items.filter(i=>i.valid).length} URLs from text`);
    setTimeout(()=>setToast(null),2500);
  };

  const handleOpenAll = ()=>{
    const items = parsed.length>0 ? parsed : getItems(input);
    if(items.length===0) {handleExtract(); return;}
    if(parsed.length===0) setParsed(items);
    const validUrls = items.filter(i=>i.valid).map(i=>i.normalized);
    if(validUrls.length===0) return;
    let opened=0, blocked=0; const rem:string[]=[];
    for(let i=0;i<validUrls.length;i++){
      const win = window.open(validUrls[i], '_blank', 'noopener,noreferrer');
      if(!win){blocked++; rem.push(validUrls[i]);} else opened++;
    }
    setLast({opened, blocked, remaining:rem});
  };

  const handleCopyAll = async ()=>{
    const urls = (parsed.length>0 ? parsed : getItems(input)).filter(i=>i.valid).map(i=>i.normalized).join('\n');
    if(!urls) return;
    try{await navigator.clipboard.writeText(urls); setToast('Copied all URLs!');}catch{ setToast('Copy failed');}
    setTimeout(()=>setToast(null),2000);
  };

  const handleExportCsv = ()=>{
    const items = (parsed.length>0 ? parsed : getItems(input)).filter(i=>i.valid);
    if(items.length===0) return;
    const csv = ['url,domain', ...items.map(i=>`"${i.normalized}","${i.domain}"`)].join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='urls.csv'; a.click(); URL.revokeObjectURL(url);
    setToast('CSV exported');
    setTimeout(()=>setToast(null),2000);
  };

  const handleShuffle = ()=>{
    const items = parsed.length>0 ? [...parsed] : getItems(input);
    for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [items[i], items[j]]=[items[j], items[i]];}
    setParsed(items);
    setToast('Shuffled!');
    setTimeout(()=>setToast(null),1500);
  };

  const handleOpenRemaining = ()=>{
    if(!last?.remaining.length) return;
    let opened=last.opened, blocked=0; const rem:string[]=[];
    for(let i=0;i<last.remaining.length;i++){
      const w=window.open(last.remaining[i], '_blank','noopener,noreferrer');
      if(!w){blocked++; rem.push(last.remaining[i]);} else opened++;
    }
    setLast({opened, blocked, remaining:rem});
  };

  const hero = view==='youtube' ? {title:t('heroYoutube'), sub:t('subYoutube'), example:"https://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://www.youtube.com/watch?v=jNQXAC9IVRw\nhttps://youtu.be/abc123"} : view==='google' ? {title:t('heroGoogle'), sub:t('subGoogle'), example:"https://www.google.com/search?q=bulk+opener\nhttps://en.wikipedia.org/wiki/URL\nhttps://example.com"} : {title:t('heroTitle'), sub:t('heroSub'), example:"Paste any text like:\nCheck these: https://google.com, www.youtube.com/watch?v=test and example.com/page"};

  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'bg-[#070709] text-zinc-100' : 'bg-[#fcfaf8] text-zinc-900'}`}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Inter:wght@400;500;600;700&display=swap'); h1,.display{font-family:'Bricolage Grotesque',sans-serif; letter-spacing:-0.04em} body{font-family:'Inter',sans-serif}`}</style>
      <header className={`sticky top-0 z-40 backdrop-blur-xl border-b ${dark ? 'bg-zinc-950/90 border-zinc-800' : 'bg-white/90 border-zinc-200'}`}>
        <div className="mx-auto max-w-[1280px] px-6 h-[72px] flex items-center justify-between">
          <button onClick={()=>setView('home')} className="flex items-center gap-3"><span className={`h-10 w-10 rounded-[12px] grid place-items-center font-black text-[18px] ${dark ? 'bg-white text-black' : 'bg-zinc-900 text-white'}`}>↗</span><span className="display font-[800] text-[18px]">Open Multiple URLs</span><span className={`ml-2 hidden sm:inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${dark ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-900 text-white'}`}>{t('immediate')}</span></button>
          <div className="flex items-center gap-2.5">
            <nav className="hidden lg:flex gap-5 text-[13px] font-[600]"><button onClick={()=>setView('home')} className={`px-3 py-1.5 rounded-full ${view==='home'?'bg-zinc-900 text-white dark:bg-white dark:text-black':''}`}>{t('navHome')}</button><button onClick={()=>setView('youtube')} className={`px-3 py-1.5 rounded-full ${view==='youtube'?'bg-zinc-900 text-white dark:bg-white dark:text-black':''}`}>{t('navYoutube')}</button><button onClick={()=>setView('google')} className={`px-3 py-1.5 rounded-full ${view==='google'?'bg-zinc-900 text-white dark:bg-white dark:text-black':''}`}>{t('navGoogle')}</button><button onClick={()=>setView('blog')}>{t('navBlog')}</button></nav>
            <div className="relative">
              <button onClick={()=>setShowLang(!showLang)} className={`h-10 px-4 rounded-full border flex items-center gap-2 text-[13px] font-[600] ${dark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white shadow-sm'}`}><Globe className="h-4 w-4"/>{LANGS.find(l=>l.code===lang)?.flag} <span className="hidden sm:block">{LANGS.find(l=>l.code===lang)?.native}</span><ChevronDown className="h-3 w-3 opacity-60"/></button>
              {showLang && <div className={`absolute right-0 mt-3 w-[300px] max-h-[420px] overflow-auto rounded-[20px] border shadow-2xl z-50 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>{LANGS.map(l=> <button key={l.code} onClick={()=>{setLang(l.code as Lang); setShowLang(false);}} className={`w-full text-left px-5 py-3 text-[13.5px] flex justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800 ${lang===l.code?'bg-zinc-50 dark:bg-zinc-800 font-bold':''}`}><span>{l.flag} {l.native}</span><span className="text-[11px] opacity-50">{l.code.toUpperCase()}</span></button>)}</div>}
            </div>
            <button onClick={()=>setDark(!dark)} className={`h-10 w-10 rounded-full border grid place-items-center ${dark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'}`}>{dark ? '☀️' : '🌙'}</button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-[1280px] px-6 py-12">
          <div className="max-w-[800px]">
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-bold ${dark ? 'bg-zinc-900 border-zinc-800 text-zinc-300' : 'bg-white border-zinc-200 text-zinc-600 shadow-sm'}`}><Wand2 className="h-3 w-3"/>Extract from any text • {t('immediate')} • Premium</div>
            <h1 className="display mt-6 text-[40px] sm:text-[60px] font-[800] leading-[0.88] tracking-[-0.04em]">{hero.title}</h1>
            <p className={`mt-6 text-[17px] leading-8 font-[500] max-w-[640px] ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>{hero.sub}</p>
            {view!=='home' && <div className={`mt-6 p-4 rounded-[16px] border text-[13px] ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-amber-50 border-amber-200'}`}><b>SEO page:</b> /open-multiple-{view}-links — {hero.sub} Optimized for Google search "{view} bulk opener".</div>}
          </div>

          <div className={`mt-10 rounded-[32px] border-[1.5px] shadow-[0_16px_64px_rgba(0,0,0,0.08)] p-6 sm:p-8 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
            <div className="flex flex-wrap gap-2 mb-4">
              <button onClick={()=>setInput(hero.example)} className={`h-8 px-4 rounded-full border text-[12px] font-bold ${dark ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-zinc-50'}`}>Load Example for {view}</button>
              <span className="text-[12px] opacity-60 py-1.5">Paste paragraph, email, chat — we auto-extract URLs</span>
            </div>
            <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder={hero.example} className={`w-full min-h-[260px] rounded-[20px] border-[1.5px] p-6 text-[15px] font-[500] leading-7 outline-none focus:ring-[6px] focus:ring-blue-500/10 focus:border-blue-500 transition-all ${dark ? 'bg-zinc-950 border-zinc-800 placeholder:text-zinc-600' : 'bg-[#fcfaf8] border-zinc-200 placeholder:text-zinc-400'}`}/>

            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={()=>{const items=getItems(input); setParsed(items); handleOpenAll();}} className="h-[50px] px-8 rounded-full bg-[#111] text-white dark:bg-white dark:text-black font-[700] text-[14.5px] flex items-center gap-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"><ExternalLink className="h-[18px] w-[18px]"/>{t('openAll')} {parsed.filter(i=>i.valid).length>0 ? `(${parsed.filter(i=>i.valid).length})` : ''}</button>
              <button onClick={handleExtract} className={`h-[50px] px-7 rounded-full border font-[600] text-[14px] flex items-center gap-2 ${dark ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-white shadow-sm'}`}><Wand2 className="h-4 w-4"/>{t('extractBtn')}</button>
              <button onClick={handleCopyAll} className={`h-[50px] px-7 rounded-full border font-[600] text-[14px] flex items-center gap-2 ${dark ? 'border-zinc-800' : 'border-zinc-200 bg-white shadow-sm'}`}><Copy className="h-4 w-4"/>{t('copyAll')}</button>
              <button onClick={handleExportCsv} className={`h-[50px] px-7 rounded-full border font-[600] text-[14px] flex items-center gap-2 ${dark ? 'border-zinc-800' : 'border-zinc-200 bg-white shadow-sm'}`}><Download className="h-4 w-4"/>{t('exportCsv')}</button>
              <button onClick={handleShuffle} className={`h-[50px] px-7 rounded-full border font-[600] text-[14px] flex items-center gap-2 ${dark ? 'border-zinc-800' : 'border-zinc-200 bg-white shadow-sm'}`}><Shuffle className="h-4 w-4"/>{t('shuffle')}</button>
              <button onClick={()=>{setInput(''); setParsed([]); setLast(null);}} className={`h-[50px] px-7 rounded-full border font-[600] text-[14px] ${dark ? 'border-zinc-800' : 'border-zinc-200 bg-white shadow-sm'}`}><Trash2 className="h-4 w-4 inline mr-1"/>{t('clear')}</button>
              <button onClick={()=>fileRef.current?.click()} className={`h-[50px] px-7 rounded-full border font-[600] text-[14px] ${dark ? 'border-zinc-800' : 'border-zinc-200 bg-white shadow-sm'}`}>{t('importBtn')}</button>
              <input ref={fileRef} type="file" accept=".txt,.csv" className="hidden" onChange={(e)=>{const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=ev=>{const txt=ev.target?.result as string; setInput(prev=> prev? prev+'\n'+txt: txt);}; r.readAsText(f);}}/>
            </div>

            {last && <div className={`mt-6 p-5 rounded-[18px] border text-[13.5px] font-[600] flex items-center justify-between ${last.blocked>0 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'}`}><span>{t('opened')} {last.opened}. {last.blocked>0 ? `${last.blocked} ${t('blocked')} – ${t('allowMsg')}` : ''}</span>{last.remaining.length>0 && <button onClick={handleOpenRemaining} className="h-9 px-5 rounded-full bg-zinc-900 text-white text-[12px] font-bold">{t('openRemaining')} ({last.remaining.length})</button>}</div>}

            <div className="mt-8 flex gap-2.5 flex-wrap">
              <span className={`h-8 px-4 rounded-full border text-[12px] font-bold flex items-center gap-1.5 ${dark ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}>{t('total')}: {parsed.length}</span>
              <span className="h-8 px-4 rounded-full bg-emerald-500 text-white text-[12px] font-bold flex items-center">{t('valid')}: {parsed.filter(i=>i.valid).length}</span>
              <span className="h-8 px-4 rounded-full bg-red-500 text-white text-[12px] font-bold flex items-center">{t('invalid')}: {parsed.filter(i=>!i.valid).length}</span>
              <span className={`h-8 px-4 rounded-full border text-[12px] font-bold ${dark ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-zinc-200'}`}>{t('domains')}: {new Set(parsed.filter(i=>i.valid).map(i=>i.domain)).size}</span>
            </div>

            <div className="mt-8">
              {parsed.length===0 ? <div className={`py-16 text-center rounded-[22px] border-[1.5px] border-dashed ${dark ? 'border-zinc-800 text-zinc-500' : 'border-zinc-300 text-zinc-500'}`}><div className="display font-bold text-[16px]">{t('emptyTitle')}</div><div className="text-[13px] mt-2 max-w-[500px] mx-auto">{t('emptySub')}</div></div> : <div className={`rounded-[22px] border overflow-hidden ${dark ? 'border-zinc-800' : 'border-zinc-200'}`}><div className="max-h-[440px] overflow-auto divide-y divide-zinc-200 dark:divide-zinc-800">{parsed.map((it,i)=> <div key={it.id} className="grid grid-cols-[48px_1fr_90px_110px] gap-2 px-6 py-4 text-[13.5px] items-center"><span className="opacity-40 text-[11px] font-bold">#{i+1}</span><span className="break-all font-[500]">{it.normalized}</span><span className={`text-[11px] px-3 py-1 rounded-full font-bold w-fit ${it.valid ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>{it.valid?t('valid'):t('invalid')}</span><span className="flex gap-2"><button disabled={!it.valid} onClick={()=>window.open(it.normalized,'_blank','noopener,noreferrer')} className="h-9 px-4 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-black text-[12px] font-bold disabled:opacity-30">Open</button><button onClick={()=>setParsed(p=>p.filter(x=>x.id!==it.id))} className="h-9 w-9 rounded-full border grid place-items-center"><X className="h-4 w-4"/></button></span></div>)}</div></div>}
            </div>
          </div>

          <div className={`mt-12 rounded-[28px] border-[1.5px] p-7 sm:p-8 ${dark ? 'bg-[#111] border-zinc-800' : 'bg-[#fffbeb] border-amber-200'}`}>
            <h3 className="display font-[800] text-[20px] flex items-center gap-2.5"><Info className="h-5 w-5 text-amber-600"/>{t('popupTitle')}</h3>
            <p className="mt-2.5 text-[13.5px] opacity-80 font-[500]">{t('popupSub')}</p>
          </div>

          <div className="mt-16 grid md:grid-cols-3 gap-6">
            <div className={`rounded-[24px] border p-6 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'}`}><h4 className="display font-bold text-[16px]">More URL Tools (Traffic Ideas)</h4><ul className="mt-4 space-y-2 text-[13px] font-medium list-disc pl-4"><li>/open-multiple-tiktok-links</li><li>/open-multiple-instagram-links</li><li>/bulk-domain-checker</li><li>/extract-emails-from-text</li><li>/url-encoder-decoder</li><li>/utm-builder</li><li>/broken-link-checker</li></ul></div>
            <div className={`rounded-[24px] border p-6 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'}`}><h4 className="display font-bold text-[16px]">SEO Pages to Create</h4><ul className="mt-4 space-y-2 text-[13px] font-medium"><li>✓ /open-multiple-youtube-links (done)</li><li>✓ /open-multiple-google-search-results (done)</li><li>→ /open-multiple-links-from-text</li><li>→ /bulk-url-opener-online-free</li><li>→ /how-to-open-100-tabs-at-once</li></ul></div>
            <div className={`rounded-[24px] border p-6 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'}`}><h4 className="display font-bold text-[16px]">Traffic Boosters</h4><ul className="mt-4 space-y-2 text-[13px] font-medium"><li>Chrome Extension (1 click)</li><li>Product Hunt launch</li><li>Reddit r/SEO, r/marketing</li><li>Submit to 100 free-tools directories</li><li>Add FAQ schema for rich results</li></ul></div>
          </div>
        </div>
      </main>
    </div>
  );
}
