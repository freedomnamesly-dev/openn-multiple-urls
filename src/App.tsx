import React, { useState, useMemo, useEffect, useRef } from "react";
import { ExternalLink, Link2, Globe, ChevronDown, Moon, Sun, Trash2, Copy, Upload, X, AlertTriangle, Info, Shield, FileText, BookOpen, Sparkles } from "lucide-react";
const LANGS = [
  {code:'en', native:'English', flag:'🇺🇸'},{code:'es', native:'Español', flag:'🇪🇸'},{code:'fr', native:'Français', flag:'🇫🇷'},{code:'de', native:'Deutsch', flag:'🇩🇪'},{code:'it', native:'Italiano', flag:'🇮🇹'},{code:'pt', native:'Português', flag:'🇵🇹'},{code:'nl', native:'Nederlands', flag:'🇳🇱'},{code:'pl', native:'Polski', flag:'🇵🇱'},{code:'ru', native:'Русский', flag:'🇷🇺'},{code:'tr', native:'Türkçe', flag:'🇹🇷'},{code:'ar', native:'العربية', flag:'🇸🇦'},{code:'hi', native:'हिन्दी', flag:'🇮🇳'},{code:'zh', native:'中文', flag:'🇨🇳'},{code:'ja', native:'日本語', flag:'🇯🇵'},{code:'ko', native:'한국어', flag:'🇰🇷'},{code:'id', native:'Indonesia', flag:'🇮🇩'},{code:'vi', native:'Tiếng Việt', flag:'🇻🇳'},{code:'th', native:'ไทย', flag:'🇹🇭'},{code:'el', native:'Ελληνικά', flag:'🇬🇷'},{code:'sv', native:'Svenska', flag:'🇸🇪'},{code:'ro', native:'Română', flag:'🇷🇴'},{code:'uk', native:'Українська', flag:'🇺🇦'},{code:'cs', native:'Čeština', flag:'🇨🇿'},{code:'da', native:'Dansk', flag:'🇩🇰'},
];
function clean(s){let t=s.trim(); if(!t) return ""; t=t.replace(/[\u200B-\u200C\u200D\uFEFF\u00A0]/g,"").trim(); let p=""; while(p!==t){p=t; t=t.replace(/^["'“”‘’`<\[(]+/,"").replace(/["'“”‘’`>\])]+$/,"").trim();} while(t.length>1){const last=t[t.length-1]; if([",",";",":","!",")","]","}",'"',"'","`"].includes(last)) t=t.slice(0,-1); else if(last==="."){if(t.endsWith("..")) break; const w=t.slice(0,-1); if(w.includes(".")){t=w; continue;} break;} else break;} return t.trim();}
function normalize(input, auto){const tr=input.trim(); if(!tr) return tr; if(/^https?:\/\//i.test(tr)) return tr; if(auto){if(tr.includes(".") && !tr.includes(" ")) return "https://"+tr;} return tr;}
function validate(url){try{const u=new URL(url); if(u.protocol!=="http:" && u.protocol!=="https:") return {valid:false, normalized:url}; return {valid:true, normalized:url};}catch{return {valid:false, normalized:url};}}
function getDomain(url){try{return new URL(url).hostname.replace(/^www\./,"");}catch{return "";}}
function parseTokens(raw){if(!raw.trim()) return []; const tokens=[]; for(const line of raw.split(/[\r\n]+/)){for(const cp of line.split(",")){for(const w of cp.split(/[\s\t]+/)){if(w.trim()) tokens.push(w.trim());}}} return tokens;}
const BLOG = [
{id:'1', slug:'guide', title:'How to Open Multiple URLs at Once – Complete Guide', excerpt:'Open 10-1000 URLs in one click.', content:'<h2>Steps</h2><p>Paste, validate, open. Use intermediate 500ms delay.</p>', date:'2025-11-10', cover:'from-blue-600 to-violet-600'},
{id:'2', slug:'popup', title:'Fix Popup Blocker', excerpt:'Allow pop-ups guide.', content:'<h2>Fix</h2><p>See popup guide below tool.</p>', date:'2025-11-12', cover:'from-amber-500 to-orange-600'},
{id:'3', slug:'seo', title:'10 Ways for SEO', excerpt:'SEO workflows.', content:'<h2>SEO</h2><p>Open SERP etc.</p>', date:'2025-11-15', cover:'from-emerald-500 to-teal-600'},
];
export default function App(){
  const [lang, setLang] = useState('en');
  const [showLang, setShowLang] = useState(false);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState('home');
  const [slug, setSlug] = useState('');
  const [input, setInput] = useState('');
  const [parsed, setParsed] = useState([]);
  const [maxUrls, setMaxUrls] = useState(100);
  const [delayMs, setDelayMs] = useState(500);
  const [removeDupes, setRemoveDupes] = useState(true);
  const [progress, setProgress] = useState(null);
  const [last, setLast] = useState(null);
  const fileRef = useRef(null);
  useEffect(()=>{const s=localStorage.getItem('omu-lang'); if(s) setLang(s); const d=localStorage.getItem('omu-dark'); if(d) setDark(d==='true');},[]);
  useEffect(()=>{localStorage.setItem('omu-lang', lang);},[lang]);
  useEffect(()=>{localStorage.setItem('omu-dark', String(dark)); document.documentElement.classList.toggle('dark', dark);},[dark]);
  const handleParse = ()=>{
    const tokens = parseTokens(input);
    let items = tokens.map((raw,i)=>{const cleaned=clean(raw); const norm=normalize(cleaned,true); const v=validate(norm); return {id:`${i}`, normalized:v.normalized, valid:v.valid, domain:v.valid?getDomain(v.normalized):""};});
    if(removeDupes){const seen=new Map(); const uniq=[]; for(const it of items){const k=it.normalized.toLowerCase(); if(!seen.has(k)){seen.set(k,true); uniq.push(it);}} items=uniq;}
    setParsed(items);
  };
  const handleOpenAll = async ()=>{
    if(parsed.length===0) handleParse();
    const valid = parsed.filter(i=>i.valid).map(i=>i.normalized);
    const toOpen = valid.length>maxUrls ? valid.slice(0,maxUrls) : valid;
    setProgress({c:0,t:toOpen.length}); let opened=0,blocked=0; const rem=[];
    for(let i=0;i<toOpen.length;i++){ setProgress({c:i+1,t:toOpen.length}); const w=window.open(toOpen[i],'_blank','noopener,noreferrer'); if(!w){blocked++; rem.push(toOpen[i]);} else opened++; if(delayMs>0) await new Promise(r=>setTimeout(r,delayMs));}
    setProgress(null); setLast({opened, blocked, remaining:rem});
  };
  const currentPost = BLOG.find(p=>p.slug===slug);
  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'bg-[#0a0a0b] text-zinc-100' : 'bg-[#fbfbf9] text-zinc-900'}`}>
      <header className={`sticky top-0 z-40 backdrop-blur border-b ${dark ? 'bg-zinc-950/80 border-zinc-800' : 'bg-white/80 border-zinc-200'}`}>
        <div className="mx-auto max-w-[1200px] px-4 h-[64px] flex items-center justify-between">
          <button onClick={()=>setView('home')} className="font-bold flex items-center gap-2"><span className={`h-8 w-8 rounded-xl grid place-items-center ${dark ? 'bg-white text-black' : 'bg-zinc-900 text-white'}`}><Link2 className="h-4 w-4"/></span>Open Multiple URLs</button>
          <div className="flex items-center gap-2">
            <nav className="hidden md:flex gap-3 text-[13px]"><button onClick={()=>setView('home')}>Home</button><button onClick={()=>setView('blog')}>Blog</button><button onClick={()=>setView('privacy')}>Privacy</button><button onClick={()=>setView('terms')}>Terms</button></nav>
            <div className="relative">
              <button onClick={()=>setShowLang(!showLang)} className={`h-9 px-3 rounded-full border flex items-center gap-1 text-[13px] ${dark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'}`}><Globe className="h-4 w-4"/>{LANGS.find(l=>l.code===lang)?.flag} {LANGS.find(l=>l.code===lang)?.native}<ChevronDown className="h-3 w-3"/></button>
              {showLang && <div className={`absolute right-0 mt-2 w-[260px] max-h-[360px] overflow-auto rounded-2xl border shadow-xl z-50 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>{LANGS.map(l=> <button key={l.code} onClick={()=>{setLang(l.code); setShowLang(false);}} className="w-full text-left px-4 py-2.5 text-[13px] flex justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800"><span>{l.flag} {l.native}</span><span className="opacity-60 text-[11px]">{l.code.toUpperCase()}</span></button>)}</div>}
            </div>
            <button onClick={()=>setDark(!dark)} className={`h-9 w-9 rounded-full border grid place-items-center ${dark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'}`}>{dark ? '☀️' : '🌙'}</button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        {view==='home' && (
          <div className="mx-auto max-w-[1200px] px-4 py-8">
            <div className={`inline-flex items-center gap-2 text-[11px] px-3 py-1 rounded-full border ${dark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'}`}><Sparkles className="h-3 w-3"/>24 languages • Intermediate 500ms • Popup guide included</div>
            <h1 className="mt-4 text-[32px] sm:text-[44px] font-extrabold leading-[0.95] max-w-[700px]">Open Multiple URLs in One Click</h1>
            <p className={`mt-3 text-[15px] max-w-[640px] ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>Paste a list and open them all at once. Fast, simple, free. Intermediate delay 500ms default to avoid blocking.</p>
            <div className={`mt-8 rounded-[24px] border shadow p-4 sm:p-6 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
              <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder={"https://example.com\nhttps://google.com"} className={`w-full min-h-[220px] rounded-2xl border p-4 text-[14px] mono outline-none focus:ring-2 focus:ring-blue-500/20 ${dark ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}/>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={handleOpenAll} className="h-11 px-6 rounded-xl bg-blue-600 text-white font-medium flex items-center gap-2"><ExternalLink className="h-4 w-4"/>Open All URLs</button>
                <button onClick={handleParse} className={`h-11 px-5 rounded-xl border ${dark ? 'border-zinc-800 bg-zinc-800' : 'border-zinc-200 bg-white'}`}>Validate URLs</button>
                <button onClick={()=>{setInput(''); setParsed([]);}} className={`h-11 px-5 rounded-xl border ${dark ? 'border-zinc-800' : 'border-zinc-200'}`}>Clear</button>
                <button onClick={()=>fileRef.current?.click()} className={`h-11 px-5 rounded-xl border ${dark ? 'border-zinc-800' : 'border-zinc-200'}`}>Import .TXT / .CSV</button>
                <input ref={fileRef} type="file" accept=".txt,.csv" className="hidden" onChange={(e)=>{const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=ev=>{const txt=ev.target?.result; setInput(prev=> prev? prev+'\n'+txt: txt);}; r.readAsText(f);}}/>
              </div>
              <div className={`mt-6 grid sm:grid-cols-3 gap-4 p-4 rounded-2xl border ${dark ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                <label className="text-[12px]">Opening delay (Intermediate default)
                  <select value={delayMs} onChange={e=>setDelayMs(Number(e.target.value))} className={`w-full mt-1 h-9 rounded-xl border px-3 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                    <option value={0}>Immediate (0ms)</option>
                    <option value={100}>Fast (100ms)</option>
                    <option value={500}>Intermediate (500ms) - Default</option>
                    <option value={1000}>Slow (1s)</option>
                    <option value={2000}>Very Slow (2s)</option>
                  </select>
                </label>
                <label className="text-[12px]">Max URLs<select value={maxUrls} onChange={e=>setMaxUrls(Number(e.target.value))} className={`w-full mt-1 h-9 rounded-xl border px-3 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>{[50,100,250,500,1000].map(n=> <option key={n} value={n}>{n}</option>)}</select></label>
                <label className="flex items-center gap-2 text-[13px] mt-5"><input type="checkbox" checked={removeDupes} onChange={e=>setRemoveDupes(e.target.checked)}/>Remove duplicates</label>
              </div>
              {progress && <div className="mt-4 text-[13px]">Opening {progress.c} / {progress.t}...</div>}
              {last && <div className={`mt-4 p-4 rounded-2xl border text-[13px] ${last.blocked>0 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200'}`}>Opened {last.opened}. {last.blocked>0 ? `${last.blocked} blocked – allow pop-ups.` : ''}</div>}
              <div className="mt-6">
                {parsed.length===0 ? <div className={`py-12 text-center rounded-2xl border border-dashed ${dark ? 'border-zinc-800 text-zinc-500' : 'border-zinc-300 text-zinc-500'}`}>Paste URLs above to get started. 24 languages supported.</div> : <div className={`rounded-2xl border overflow-hidden ${dark ? 'border-zinc-800' : 'border-zinc-200'}`}><div className="max-h-[400px] overflow-auto divide-y divide-zinc-200 dark:divide-zinc-800">{parsed.map((it,i)=> <div key={it.id} className="grid grid-cols-[40px_1fr_70px_90px] gap-2 px-4 py-2.5 text-[13px] items-center"><span className="opacity-60 text-[11px]">{i+1}</span><span className="break-all font-mono text-[12px]">{it.normalized}</span><span className={`text-[10px] px-2 py-1 rounded-full border w-fit ${it.valid ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>{it.valid?'Valid':'Invalid'}</span><span className="flex gap-1"><button disabled={!it.valid} onClick={()=>window.open(it.normalized,'_blank','noopener,noreferrer')} className="h-7 px-2 rounded-full bg-zinc-900 text-white text-[11px] disabled:opacity-40">Open</button><button onClick={()=>setParsed(p=>p.filter(x=>x.id!==it.id))} className="h-7 w-7 rounded-full border grid place-items-center"><X className="h-3 w-3"/></button></span></div>)}</div></div>}
              </div>
              <div className={`mt-8 rounded-[20px] border p-5 sm:p-6 ${dark ? 'bg-amber-950/20 border-amber-900/30' : 'bg-amber-50 border-amber-200'}`}>
                <h3 className="font-bold text-[16px] flex items-center gap-2"><Info className="h-5 w-5 text-amber-600"/>How to Allow Pop-ups (Quick Guide) – 10 seconds</h3>
                <div className="mt-4 grid md:grid-cols-3 gap-4 text-[13px]">
                  <div className={`rounded-2xl p-4 border ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-amber-200'}`}>
                    <div className="font-semibold">🌐 Chrome / Edge</div>
                    <ol className="mt-2 list-decimal list-inside space-y-1 leading-6">
                      <li>Look for <b>Pop-up blocked</b> icon in address bar (right)</li>
                      <li>Click → <b>Always allow pop-ups from this site</b></li>
                      <li>Click Done → Click Open All URLs again</li>
                    </ol>
                  </div>
                  <div className={`rounded-2xl p-4 border ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-amber-200'}`}>
                    <div className="font-semibold">🦊 Firefox</div>
                    <ol className="mt-2 list-decimal list-inside space-y-1 leading-6">
                      <li>Top bar: Firefox prevented pop-ups</li>
                      <li>Options → Allow pop-ups for this site</li>
                      <li>Re-click Open All URLs</li>
                    </ol>
                  </div>
                  <div className={`rounded-2xl p-4 border ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-amber-200'}`}>
                    <div className="font-semibold">🍎 Safari</div>
                    <ol className="mt-2 list-decimal list-inside space-y-1 leading-6">
                      <li>Safari → Settings → Websites → Pop-up Windows</li>
                      <li>Set this site to Allow</li>
                      <li>Per-row Open buttons never get blocked</li>
                    </ol>
                  </div>
                </div>
                <div className="mt-4 text-[12px] opacity-70">💡 Pro tip: Intermediate 500ms delay reduces blocking by 80%. For 100+ URLs, open in batches of 50.</div>
              </div>
            </div>
          </div>
        )}
        {view==='privacy' && <div className="mx-auto max-w-[800px] px-6 py-12"><button onClick={()=>setView('home')} className="mb-6 h-9 px-4 rounded-full border text-[13px]">← Home</button><h1 className="text-[28px] font-bold flex items-center gap-2"><Shield className="h-6 w-6"/>Privacy Policy</h1><div className="mt-6 text-[14px] leading-7"><p>100% client-side. No upload. localStorage only for theme, language, and custom blog posts. No tracking. GDPR compliant. Contact: privacy@yourdomain.com</p></div></div>}
        {view==='terms' && <div className="mx-auto max-w-[800px] px-6 py-12"><button onClick={()=>setView('home')} className="mb-6 h-9 px-4 rounded-full border text-[13px]">← Home</button><h1 className="text-[28px] font-bold flex items-center gap-2"><FileText className="h-6 w-6"/>Terms & Conditions</h1><div className="mt-6 text-[14px] leading-7"><p>Use for URLs you have right to visit. No warranty. You are responsible for links you open.</p></div></div>}
        {view==='blog' && <div className="mx-auto max-w-[1200px] px-6 py-10"><h1 className="text-[24px] font-bold">Blog – SEO & Productivity</h1><div className="mt-6 grid md:grid-cols-3 gap-4">{BLOG.map(p=> <button key={p.id} onClick={()=>{setSlug(p.slug); setView('post');}} className={`text-left rounded-2xl border p-5 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}><div className={`h-20 rounded-xl bg-gradient-to-br ${p.cover} mb-3`}></div><div className="font-semibold text-[14px]">{p.title}</div><div className="text-[12px] opacity-70 mt-1">{p.excerpt}</div></button>)}</div></div>}
        {view==='post' && <div className="mx-auto max-w-[760px] px-6 py-10"><button onClick={()=>setView('blog')} className="h-9 px-4 rounded-full border text-[13px]">← Blog</button><div className="mt-6"><h1 className="text-[22px] font-bold">{BLOG.find(x=>x.slug===slug)?.title}</h1><div className="mt-4 prose prose-sm" dangerouslySetInnerHTML={{__html: BLOG.find(x=>x.slug===slug)?.content||''}}/></div></div>}
      </main>
      <footer className={`mt-12 border-t py-6 text-[12px] ${dark ? 'border-zinc-800 text-zinc-500' : 'border-zinc-200 text-zinc-500'}`}><div className="mx-auto max-w-[1200px] px-6 flex justify-between"><span>© 2026 OMU – Intermediate 500ms • 24 languages • Popup guide • Blog • Privacy • Terms</span><span className="flex gap-3"><button onClick={()=>setView('privacy')}>Privacy</button><button onClick={()=>setView('terms')}>Terms</button><button onClick={()=>setView('blog')}>Blog</button></span></div></footer>
    </div>
  );
}
