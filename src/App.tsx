
import React, { useState, useMemo, useEffect, useRef } from "react";
import { ExternalLink, Link2, Globe, ChevronDown, Trash2, Upload, X, Info, Shield, FileText, BookOpen, Sparkles } from "lucide-react";

const LANGS = [
  {code:'en', native:'English', flag:'🇺🇸'},{code:'fr', native:'Français', flag:'🇫🇷'},{code:'es', native:'Español', flag:'🇪🇸'},{code:'de', native:'Deutsch', flag:'🇩🇪'},{code:'it', native:'Italiano', flag:'🇮🇹'},{code:'pt', native:'Português', flag:'🇵🇹'},{code:'nl', native:'Nederlands', flag:'🇳🇱'},{code:'pl', native:'Polski', flag:'🇵🇱'},{code:'ru', native:'Русский', flag:'🇷🇺'},{code:'tr', native:'Türkçe', flag:'🇹🇷'},{code:'ar', native:'العربية', flag:'🇸🇦'},{code:'hi', native:'हिन्दी', flag:'🇮🇳'},{code:'zh', native:'中文', flag:'🇨🇳'},{code:'ja', native:'日本語', flag:'🇯🇵'},{code:'ko', native:'한국어', flag:'🇰🇷'},{code:'id', native:'Indonesia', flag:'🇮🇩'},{code:'vi', native:'Tiếng Việt', flag:'🇻🇳'},{code:'th', native:'ไทย', flag:'🇹🇭'},{code:'el', native:'Ελληνικά', flag:'🇬🇷'},{code:'sv', native:'Svenska', flag:'🇸🇪'},{code:'ro', native:'Română', flag:'🇷🇴'},{code:'uk', native:'Українська', flag:'🇺🇦'},{code:'cs', native:'Čeština', flag:'🇨🇿'},{code:'da', native:'Dansk', flag:'🇩🇰'},
] as const;
type Lang = typeof LANGS[number]['code'];

const T: Record<string, Record<string,string>> = {
  en: {heroTitle:"Open Multiple URLs in One Click", heroSub:"Paste a list of links and open them all instantly. Fast, simple and free.", openAll:"Open All URLs", validate:"Validate", clear:"Clear", importBtn:"Import TXT / CSV", total:"Total", valid:"Valid", invalid:"Invalid", domains:"Domains", search:"Search URLs...", emptyTitle:"Paste your URLs above to get started.", emptySub:"You can paste hundreds of links at once.", navHome:"Home", navBlog:"Blog", navPrivacy:"Privacy", navTerms:"Terms", popupTitle:"How to Allow Pop-ups (Quick Guide)", popupSub:"If browser blocked tabs, fix it in 10 seconds:", chrome:"Chrome / Edge", firefox:"Firefox", safari:"Safari", tip:"Use Instant opening. If blocked, allow pop-ups and click Open Remaining.", opened:"Opened", blocked:"blocked", allowMsg:"Allow pop-ups for this site.", openRemaining:"Open Remaining", instant:"Opening Instantly"},
  fr: {heroTitle:"Ouvrir Plusieurs URLs en Un Clic", heroSub:"Collez une liste de liens et ouvrez-les tous instantanément. Rapide et gratuit.", openAll:"Ouvrir Toutes les URLs", validate:"Valider", clear:"Effacer", importBtn:"Importer", total:"Total", valid:"Valides", invalid:"Invalides", domains:"Domaines", search:"Rechercher...", emptyTitle:"Collez vos URLs ci-dessus.", emptySub:"Centaines de liens à la fois.", navHome:"Accueil", navBlog:"Blog", navPrivacy:"Confidentialité", navTerms:"Conditions", popupTitle:"Comment Autoriser les Pop-ups", popupSub:"Si le navigateur a bloqué:", chrome:"Chrome / Edge", firefox:"Firefox", safari:"Safari", tip:"Utilisez ouverture instantanée.", opened:"Ouvert", blocked:"bloqués", allowMsg:"Autorisez les pop-ups.", openRemaining:"Ouvrir le Reste", instant:"Ouverture Instantanée"},
  es: {heroTitle:"Abre Múltiples URLs en Un Clic", heroSub:"Pega una lista y ábrelos al instante.", openAll:"Abrir Todas", validate:"Validar", clear:"Limpiar", importBtn:"Importar", total:"Total", valid:"Válidas", invalid:"Inválidas", domains:"Dominios", search:"Buscar...", emptyTitle:"Pega tus URLs arriba.", emptySub:"Cientos de enlaces.", navHome:"Inicio", navBlog:"Blog", navPrivacy:"Privacidad", navTerms:"Términos", popupTitle:"Cómo Permitir Pop-ups", popupSub:"Si el navegador bloqueó:", chrome:"Chrome", firefox:"Firefox", safari:"Safari", tip:"Usa apertura instantánea.", opened:"Abiertas", blocked:"bloqueadas", allowMsg:"Permite pop-ups.", openRemaining:"Abrir Restantes", instant:"Apertura Instantánea"},
  de: {heroTitle:"Mehrere URLs mit einem Klick öffnen", heroSub:"Liste einfügen und alle sofort öffnen.", openAll:"Alle Öffnen", validate:"Validieren", clear:"Löschen", importBtn:"Importieren", total:"Gesamt", valid:"Gültig", invalid:"Ungültig", domains:"Domains", search:"Suchen...", emptyTitle:"Füge URLs oben ein.", emptySub:"Hunderte Links.", navHome:"Start", navBlog:"Blog", navPrivacy:"Datenschutz", navTerms:"AGB", popupTitle:"Pop-ups erlauben", popupSub:"Wenn blockiert:", chrome:"Chrome", firefox:"Firefox", safari:"Safari", tip:"Sofortige Öffnung nutzen.", opened:"Geöffnet", blocked:"blockiert", allowMsg:"Erlaube Pop-ups.", openRemaining:"Rest öffnen", instant:"Sofortige Öffnung"},
};

for(const l of LANGS){ if(!T[l.code]) T[l.code]=T.en; else {for(const k in T.en){ if(!T[l.code][k]) T[l.code][k]=T.en[k]; }} }

function clean(s:string){let t=s.trim(); if(!t) return ""; t=t.replace(/[​-‌‍﻿ ]/g,"").trim(); let p=""; while(p!==t){p=t; t=t.replace(/^["'“”‘’`<\[(]+/,"").replace(/["'“”‘’`>\])]+$/,"").trim();} while(t.length>1){const last=t[t.length-1]; if([",",";",":","!",")","]","}",'"',"'","`"].includes(last)) t=t.slice(0,-1); else if(last==="."){if(t.endsWith("..")) break; const w=t.slice(0,-1); if(w.includes(".")){t=w; continue;} break;} else break;} return t.trim();}
function normalize(input:string){const tr=input.trim(); if(!tr) return tr; if(/^https?:\/\//i.test(tr)) return tr; if(tr.includes(".") && !tr.includes(" ")) return "https://"+tr; return tr;}
function validateUrl(url:string){try{const u=new URL(url); if(u.protocol!=="http:" && u.protocol!=="https:") return {valid:false, norm:url}; return {valid:true, norm:url};}catch{return {valid:false, norm:url};}}
function getDomain(url:string){try{return new URL(url).hostname.replace(/^www\./,"");}catch{return "";}}
function parseTokens(raw:string){if(!raw.trim()) return []; const tokens:string[]=[]; for(const line of raw.split(/[\r\n]+/)){for(const cp of line.split(",")){for(const w of cp.split(/[\s\t]+/)){if(w.trim()) tokens.push(w.trim());}}} return tokens;}
type Item = {id:string; normalized:string; valid:boolean; domain:string;};

export default function App(){
  const [lang, setLang] = useState<Lang>('en');
  const [showLang, setShowLang] = useState(false);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<'home'|'privacy'|'terms'|'blog'>('home');
  const [input, setInput] = useState('');
  const [parsed, setParsed] = useState<Item[]>([]);
  const [progress, setProgress] = useState<{c:number,t:number}|null>(null);
  const [last, setLast] = useState<{opened:number, blocked:number, remaining:string[]}|null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const t = (k:string)=> (T[lang] && T[lang][k]) || T.en[k] || k;

  useEffect(()=>{const s=localStorage.getItem('omu-lang') as Lang; if(s) setLang(s); const d=localStorage.getItem('omu-dark'); if(d) setDark(d==='true');},[]);
  useEffect(()=>{localStorage.setItem('omu-lang', lang);},[lang]);
  useEffect(()=>{localStorage.setItem('omu-dark', String(dark)); document.documentElement.classList.toggle('dark', dark);},[dark]);

  const getItems = (raw:string)=>{
    const tokens = parseTokens(raw);
    let items: Item[] = tokens.map((r,i)=>{const cl=clean(r); const norm=normalize(cl); const v=validateUrl(norm); return {id:`${i}-${Date.now()}`, normalized:v.norm, valid:v.valid, domain:v.valid?getDomain(v.norm):""};});
    const seen=new Map(); const uniq:Item[]=[]; for(const it of items){const k=it.normalized.toLowerCase(); if(!seen.has(k)){seen.set(k,true); uniq.push(it);}}
    return uniq;
  };

  const handleParse = ()=>{const items=getItems(input); setParsed(items); setLast(null);};

  const handleOpenAll = async ()=>{
    const items = parsed.length>0 ? parsed : getItems(input);
    if(items.length===0) return;
    if(parsed.length===0) setParsed(items);
    const validUrls = items.filter(i=>i.valid).map(i=>i.normalized);
    if(validUrls.length===0) return;
    setProgress({c:0,t:validUrls.length});
    let opened=0, blocked=0; const rem:string[]=[];
    for(let i=0;i<validUrls.length;i++){
      setProgress({c:i+1,t:validUrls.length});
      const win = window.open(validUrls[i], '_blank', 'noopener,noreferrer');
      if(!win){blocked++; rem.push(validUrls[i]);} else opened++;
      await new Promise(r=>setTimeout(r, 40));
    }
    setProgress(null); setLast({opened, blocked, remaining:rem});
  };

  const handleOpenRemaining = async ()=>{
    if(!last?.remaining.length) return;
    let opened=last.opened, blocked=0; const rem:string[]=[];
    setProgress({c:0,t:last.remaining.length});
    for(let i=0;i<last.remaining.length;i++){
      setProgress({c:i+1,t:last.remaining.length});
      const w=window.open(last.remaining[i], '_blank','noopener,noreferrer');
      if(!w){blocked++; rem.push(last.remaining[i]);} else opened++;
      await new Promise(r=>setTimeout(r,40));
    }
    setProgress(null); setLast({opened, blocked, remaining:rem});
  };

  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'bg-[#08080a] text-zinc-100' : 'bg-[#fcfcfa] text-zinc-900'}`}>
      <header className={`sticky top-0 z-40 backdrop-blur-xl border-b ${dark ? 'bg-zinc-950/90 border-zinc-800' : 'bg-white/90 border-zinc-200'}`}>
        <div className="mx-auto max-w-[1200px] px-5 h-[68px] flex items-center justify-between">
          <button onClick={()=>setView('home')} className="flex items-center gap-2.5"><span className={`h-9 w-9 rounded-xl grid place-items-center font-black ${dark ? 'bg-white text-black' : 'bg-zinc-900 text-white'}`}>↗</span><span className="font-[800] text-[17px] tracking-tight" style={{fontFamily:'Outfit, sans-serif'}}>Open Multiple URLs</span></button>
          <div className="flex items-center gap-2">
            <nav className="hidden md:flex gap-5 text-[13px] font-medium"><button onClick={()=>setView('home')}>{t('navHome')}</button><button onClick={()=>setView('blog')}>{t('navBlog')}</button><button onClick={()=>setView('privacy')}>{t('navPrivacy')}</button><button onClick={()=>setView('terms')}>{t('navTerms')}</button></nav>
            <div className="relative">
              <button onClick={()=>setShowLang(!showLang)} className={`h-9 px-3.5 rounded-full border flex items-center gap-1.5 text-[13px] font-medium ${dark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'}`}><Globe className="h-4 w-4"/>{LANGS.find(l=>l.code===lang)?.flag} {LANGS.find(l=>l.code===lang)?.native}<ChevronDown className="h-3 w-3 opacity-60"/></button>
              {showLang && <div className={`absolute right-0 mt-2 w-[280px] max-h-[380px] overflow-auto rounded-2xl border shadow-2xl z-50 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>{LANGS.map(l=> <button key={l.code} onClick={()=>{setLang(l.code as Lang); setShowLang(false);}} className={`w-full text-left px-4 py-2.5 text-[13px] flex justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800 ${lang===l.code?'bg-zinc-50 dark:bg-zinc-800 font-semibold':''}`}><span>{l.flag} {l.native}</span><span className="text-[11px] opacity-60">{l.code.toUpperCase()}</span></button>)}</div>}
            </div>
            <button onClick={()=>setDark(!dark)} className={`h-9 w-9 rounded-full border grid place-items-center ${dark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'}`}>{dark ? '☀️' : '🌙'}</button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {view==='home' && (
          <div className="mx-auto max-w-[1200px] px-5 py-10">
            <div className="max-w-[760px]">
              <h1 className="text-[36px] sm:text-[54px] font-[800] leading-[0.9] tracking-[-0.03em]" style={{fontFamily:'Outfit, sans-serif'}}>{t('heroTitle')}</h1>
              <p className={`mt-4 text-[16px] leading-7 ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>{t('heroSub')} <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ml-2 ${dark ? 'bg-white text-black' : 'bg-zinc-900 text-white'}`}>{t('instant')}</span></p>
            </div>

            <div className={`mt-10 rounded-[28px] border shadow-[0_12px_48px_rgba(0,0,0,0.06)] p-5 sm:p-7 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
              <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder={"https://example.com\nhttps://google.com\nhttps://youtube.com"} className={`w-full min-h-[260px] rounded-[20px] border-[1.5px] p-5 text-[15px] font-medium leading-7 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all ${dark ? 'bg-zinc-950 border-zinc-800 placeholder:text-zinc-600' : 'bg-[#fcfcfa] border-zinc-200 placeholder:text-zinc-400'}`}/>
              
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button onClick={handleOpenAll} className="h-[46px] px-7 rounded-full bg-[#111] text-white dark:bg-white dark:text-black font-bold text-[14px] flex items-center gap-2 hover:scale-[1.02] transition"><ExternalLink className="h-4 w-4"/>{t('openAll')} {parsed.filter(i=>i.valid).length>0 ? `(${parsed.filter(i=>i.valid).length})` : ''}</button>
                <button onClick={handleParse} className={`h-[46px] px-6 rounded-full border font-semibold text-[14px] ${dark ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-white'}`}>{t('validate')}</button>
                <button onClick={()=>{setInput(''); setParsed([]); setLast(null);}} className={`h-[46px] px-6 rounded-full border font-semibold text-[14px] ${dark ? 'border-zinc-800' : 'border-zinc-200'}`}>{t('clear')}</button>
                <button onClick={()=>fileRef.current?.click()} className={`h-[46px] px-6 rounded-full border font-semibold text-[14px] ${dark ? 'border-zinc-800' : 'border-zinc-200'}`}>{t('importBtn')}</button>
                <input ref={fileRef} type="file" accept=".txt,.csv" className="hidden" onChange={(e)=>{const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=ev=>{const txt=ev.target?.result as string; setInput(prev=> prev? prev+'\n'+txt: txt);}; r.readAsText(f);}}/>
              </div>

              {progress && <div className="mt-5 text-[13px] font-medium animate-pulse">{t('instant')}... {progress.c} / {progress.t}</div>}
              {last && <div className={`mt-5 p-4 rounded-2xl border text-[13px] font-medium flex items-center justify-between ${last.blocked>0 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'}`}><span>{t('opened')} {last.opened}. {last.blocked>0 ? `${last.blocked} ${t('blocked')} – ${t('allowMsg')}` : ''}</span>{last.remaining.length>0 && <button onClick={handleOpenRemaining} className="h-8 px-4 rounded-full bg-zinc-900 text-white text-[12px] dark:bg-white dark:text-black">{t('openRemaining')} ({last.remaining.length})</button>}</div>}

              <div className="mt-7 flex gap-2 flex-wrap">
                <span className={`h-7 px-3.5 rounded-full border text-[11px] font-bold flex items-center gap-1 ${dark ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}>{t('total')}: {parsed.length}</span>
                <span className="h-7 px-3.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold flex items-center">{t('valid')}: {parsed.filter(i=>i.valid).length}</span>
                <span className="h-7 px-3.5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center">{t('invalid')}: {parsed.filter(i=>!i.valid).length}</span>
                <span className={`h-7 px-3.5 rounded-full border text-[11px] font-bold ${dark ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-zinc-200'}`}>{t('domains')}: {new Set(parsed.filter(i=>i.valid).map(i=>i.domain)).size}</span>
              </div>

              <div className="mt-7">
                {parsed.length===0 ? <div className={`py-14 text-center rounded-[20px] border-[1.5px] border-dashed ${dark ? 'border-zinc-800 text-zinc-500' : 'border-zinc-300 text-zinc-500'}`}><div className="font-bold text-[15px]" style={{fontFamily:'Outfit, sans-serif'}}>{t('emptyTitle')}</div><div className="text-[13px] mt-1.5">{t('emptySub')}</div></div> : <div className={`rounded-[20px] border overflow-hidden ${dark ? 'border-zinc-800' : 'border-zinc-200'}`}><div className="max-h-[420px] overflow-auto divide-y divide-zinc-200 dark:divide-zinc-800">{parsed.map((it,i)=> <div key={it.id} className="grid grid-cols-[44px_1fr_80px_100px] gap-2 px-5 py-3.5 text-[13px] items-center hover:bg-zinc-50 dark:hover:bg-zinc-800/50"><span className="opacity-50 text-[11px] font-bold">#{i+1}</span><span className="break-all font-medium text-[13px]">{it.normalized}</span><span className={`text-[10px] px-2.5 py-1 rounded-full font-bold w-fit ${it.valid ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>{it.valid?t('valid'):t('invalid')}</span><span className="flex gap-1.5"><button disabled={!it.valid} onClick={()=>window.open(it.normalized,'_blank','noopener,noreferrer')} className="h-8 px-3 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-black text-[12px] font-bold disabled:opacity-30">Open</button><button onClick={()=>setParsed(p=>p.filter(x=>x.id!==it.id))} className="h-8 w-8 rounded-full border grid place-items-center"><X className="h-3.5 w-3.5"/></button></span></div>)}</div></div>}
              </div>

              <div className={`mt-10 rounded-[24px] border p-6 sm:p-7 ${dark ? 'bg-[#111] border-zinc-800' : 'bg-[#fffbeb] border-amber-200'}`}>
                <h3 className="font-[800] text-[18px] flex items-center gap-2" style={{fontFamily:'Outfit, sans-serif'}}><Info className="h-5 w-5 text-amber-600"/>{t('popupTitle')}</h3>
                <p className="mt-2 text-[13px] opacity-80 font-medium">{t('popupSub')}</p>
                <div className="mt-5 grid md:grid-cols-3 gap-4 text-[13px]">
                  <div className={`rounded-[18px] p-5 border ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-amber-200'}`}>
                    <div className="font-bold flex items-center gap-2">🌐 {t('chrome')}</div>
                    <ol className="mt-3 list-decimal list-inside space-y-2 leading-6 font-medium">
                      <li>Find <b>Pop-up blocked</b> icon in address bar</li>
                      <li>Click → <b>Always allow pop-ups from this site</b></li>
                      <li>Click Done → Open All again</li>
                    </ol>
                  </div>
                  <div className={`rounded-[18px] p-5 border ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-amber-200'}`}>
                    <div className="font-bold">🦊 {t('firefox')}</div>
                    <ol className="mt-3 list-decimal list-inside space-y-2 leading-6 font-medium">
                      <li>Top bar: Firefox prevented pop-ups</li>
                      <li>Options → Allow pop-ups</li>
                      <li>Re-click Open All</li>
                    </ol>
                  </div>
                  <div className={`rounded-[18px] p-5 border ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-amber-200'}`}>
                    <div className="font-bold">🍎 Safari</div>
                    <ol className="mt-3 list-decimal list-inside space-y-2 leading-6 font-medium">
                      <li>Safari → Settings → Websites → Pop-up</li>
                      <li>Set this site to Allow</li>
                      <li>Per-row Open never gets blocked</li>
                    </ol>
                  </div>
                </div>
                <div className="mt-5 text-[12px] font-semibold opacity-70">💡 {t('tip')} {t('instant')}.</div>
              </div>
            </div>
          </div>
        )}
        {view==='privacy' && <div className="mx-auto max-w-[800px] px-6 py-12"><button onClick={()=>setView('home')} className="mb-6 h-9 px-4 rounded-full border text-[13px]">← Home</button><h1 className="text-[28px] font-bold flex items-center gap-2" style={{fontFamily:'Outfit, sans-serif'}}><Shield className="h-6 w-6"/>Privacy Policy</h1><div className="mt-6 text-[14px] leading-7"><p>100% client-side. No upload. localStorage only for theme, language.</p></div></div>}
        {view==='terms' && <div className="mx-auto max-w-[800px] px-6 py-12"><button onClick={()=>setView('home')} className="mb-6 h-9 px-4 rounded-full border text-[13px]">← Home</button><h1 className="text-[28px] font-bold" style={{fontFamily:'Outfit, sans-serif'}}>Terms & Conditions</h1><div className="mt-6 text-[14px] leading-7"><p>Use for URLs you have right to visit. No warranty.</p></div></div>}
        {view==='blog' && <div className="mx-auto max-w-[1200px] px-6 py-10"><h1 className="text-[24px] font-bold" style={{fontFamily:'Outfit, sans-serif'}}>Blog</h1><p className="mt-2 text-[14px] opacity-70">Add posts via CMS for SEO.</p></div>}
      </main>
      <footer className={`mt-12 border-t py-7 text-[12px] ${dark ? 'border-zinc-800 text-zinc-500' : 'border-zinc-200 text-zinc-500'}`}><div className="mx-auto max-w-[1200px] px-6 flex justify-between"><span className="font-medium">© 2026 Open Multiple URLs – {t('instant')} • 24 languages</span><span className="flex gap-4"><button onClick={()=>setView('privacy')}>Privacy</button><button onClick={()=>setView('terms')}>Terms</button><button onClick={()=>setView('blog')}>Blog</button></span></div></footer>
    </div>
  );
}
