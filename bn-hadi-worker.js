// BANAGAR local female Persian TTS. Adapted from Mehdi Allahyari / OncillaAI tiny-ava.
// Frontend source https://github.com/mallahyari/tiny-ava/tree/188fd27c7df8a3672f06ccc172885916256b87e6 (Apache-2.0).
// Model CC BY 4.0: https://huggingface.co/mehdi-hf/tiny-ava ; Mana dataset CC0-1.0.
'use strict';
importScripts('bn-hadi-ort.js');
const CACHE_NAME='banagar-hadi-natural-v2-'+new URL('.',self.location.href).href;
const ROOT='https://raw.githubusercontent.com/mallahyari/tiny-ava/188fd27c7df8a3672f06ccc172885916256b87e6/demo/assets/';
const ASSETS=[
 ['g2p/g2p_encoder.onnx',ROOT+'g2p/g2p_encoder.onnx','aa22db88525e657f1c1d44ba55ebb1e7e08d8693dcc6a5a22a5c053b518a600f',3459754],
 ['g2p/g2p_decoder.onnx',ROOT+'g2p/g2p_decoder.onnx','8d6635098a78d9c3c6af4fb0d01f7b6a5f3d4396fc10b0e61959b384c237a4bc',5305604],
 ['lexicon_en.tsv',ROOT+'lexicon_en.tsv','3fc930345c6b3cabc533981c4b212fa309eec83913fcdbd42919338270d64b06',3454357],
 ['tiny-ava-v2.onnx',ROOT+'tiny-ava-v2.onnx','ee49d4f51882cd7acbcd28ce7ace570e47897018d03db410b6b883bcc818bed2',36034045],
 ['ort-wasm-simd-threaded.wasm','https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort-wasm-simd-threaded.wasm','207d02be4591c156b0a98f024f3d58005b5b04c92274d759fb390338c63559ea',11246032]
];
const SAMPLE_RATE=24000,PEAK=.99;
// Exact 84-symbol unified FA + EN table (matches results/v2_bilingual/tiny-ava-v2.json)
const SYMBOLS = [
  "<pad>", "<bos>", "<eos>", "<sp>", "<unk>",
  ",", ".", "?", "!", ";", ":", '"', "'", "(", ")", "—", "…",
  "p", "b", "t", "d", "k", "ɡ", "f", "v", "θ", "ð", "s", "z", "ʃ", "ʒ", "h",
  "m", "n", "ŋ", "l", "ɹ", "j", "w", "tʃ", "dʒ", "ɾ", "ʔ", "q", "x", "r",
  "ə", "ɐ", "ɚ", "ᵻ", "ɪ", "i", "iː", "ɛ", "æ", "ʌ", "ɑː", "ɔ", "ɔː", "ʊ", "uː", "ɜː",
  "eɪ", "aɪ", "ɔɪ", "oʊ", "aʊ", "iə", "oː",
  "ɑːɹ", "ɔːɹ", "oːɹ", "ɪɹ", "ɛɹ", "ʊɹ", "aɪɚ", "aɪə", "əl", "n̩",
  "a", "e", "o", "u", "ɑ",
];
const BOS = "<bos>", EOS = "<eos>", SP = "<sp>", UNK = "<unk>";
const PUNCTUATION = new Set([",", ".", "?", "!", ";", ":", '"', "'", "(", ")", "—", "…"]);
const SYMBOL_TO_ID = Object.fromEntries(SYMBOLS.map((s, i) => [s, i]));
const PHONE_SET = new Set(SYMBOLS.slice(17));
const VOWELS = new Set(SYMBOLS.slice(46));

const VOICE_ID=2; // Mana, female Persian

const REPR1_TO_IPA = {
  a: "a", A: "ɑ", e: "e", o: "o", i: "i", u: "u",
  p: "p", b: "b", t: "t", d: "d", k: "k", g: "ɡ", q: "q", "?": "ʔ",
  f: "f", v: "v", s: "s", z: "z", S: "ʃ", Z: "ʒ", ";": "ʒ", x: "x", h: "h",
  C: "tʃ", j: "dʒ", m: "m", n: "n", l: "l", r: "r", y: "j",
};

const CHAR_MAP = {
  "\u064a": "\u06cc", "\u0649": "\u06cc", "\u0643": "\u06a9", "\u0629": "\u0647",
  "\u06c0": "\u0647", "\u0623": "\u0627", "\u0625": "\u0627", "\u0671": "\u0627",
  "\u0640": "", "\u200b": "", "\u200d": "", "\ufeff": "", "\u00a0": " ",
  "،": ",", "؟": "?", "؛": ";", "«": '"', "»": '"',
  "‘": "'", "’": "'", "“": '"', "”": '"', "–": "—", "―": "—",
};

const EN_LETTERS = {
  a: "ˈeɪ", b: "b ˈiː", c: "s ˈiː", d: "d ˈiː", e: "ˈiː", f: "ˈɛ f", g: "dʒ ˈiː", h: "ˈeɪ tʃ",
  i: "ˈaɪ", j: "dʒ ˈeɪ", k: "k ˈeɪ", l: "ˈɛ l", m: "ˈɛ m", n: "ˈɛ n", o: "ˈoʊ", p: "p ˈiː",
  q: "k j ˈuː", r: "ˈɑːɹ", s: "ˈɛ s", t: "t ˈiː", u: "j ˈuː", v: "v ˈiː", w: "d ˈʌ b əl j uː",
  x: "ˈɛ k s", y: "w ˈaɪ", z: "z ˈiː",
};

const utf8Enc = new TextEncoder();
const utf8Dec = new TextDecoder("utf-8", { fatal: false });


let g2pEncSess=null,g2pDecSess=null,ttsSess=null,enLex=null,loading=null,cancelledId=-1,active=null;
const key=name=>new URL('hadi-model-cache/'+name,self.location.href).href;
function sendStatus(text,progress=null){postMessage({type:'status',text,progress})}
async function isCached(){
 try{const c=await caches.open(CACHE_NAME);return (await Promise.all(ASSETS.map(a=>c.match(key(a[0]))))).every(Boolean)}catch{return false}
}
async function checkHash(b,a){
 if(b.byteLength!==a[3])return false;
 const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
 return h===a[2];
}
async function fetchVerified(a,allowNetwork,i){
 const c=await caches.open(CACHE_NAME),k=key(a[0]),cached=await c.match(k);
 if(cached){const b=await cached.arrayBuffer();if(await checkHash(b,a))return new Uint8Array(b);await c.delete(k)}
 if(!allowNetwork)throw Error('MODEL_NOT_INSTALLED');
 sendStatus('دریافت و بررسی فایل '+(i+1)+' از '+ASSETS.length,(i+.1)/ASSETS.length);
 const r=await fetch(a[1],{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('MODEL_DOWNLOAD_HTTP_'+r.status);
 const b=await r.arrayBuffer();
 if(!await checkHash(b,a))throw Error('MODEL_INTEGRITY_ERROR');
 await c.put(k,new Response(b));return new Uint8Array(b)
}
async function loadAll(allowNetwork=false){
 if(ttsSess&&g2pEncSess&&g2pDecSess&&enLex)return;
 if(loading)return loading;
 loading=(async()=>{
  let all=[];try{
   for(let i=0;i<ASSETS.length;i++)all.push(await fetchVerified(ASSETS[i],allowNetwork,i));
   sendStatus('آماده‌سازی موتور آفلاین',.95);
   ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
   ort.env.wasm.wasmPaths={mjs:new URL('bn-hadi-ort-module.js',self.location.href).href};
   ort.env.wasm.wasmBinary=all[4];
   enLex=new Map();for(const line of utf8Dec.decode(all[2]).split('\n')){const t=line.indexOf('\t');if(t>0)enLex.set(line.slice(0,t),line.slice(t+1).trim())}
   const opts={executionProviders:['wasm']};
   g2pEncSess=await ort.InferenceSession.create(all[0],opts);
   g2pDecSess=await ort.InferenceSession.create(all[1],opts);
   ttsSess=await ort.InferenceSession.create(all[3],opts);
   sendStatus('مدل زنانه فارسی آماده است',1);
  }catch(e){for(const s of [g2pEncSess,g2pDecSess,ttsSess])try{await s?.release()}catch{};g2pEncSess=g2pDecSess=ttsSess=enLex=null;throw e}
  finally{all=[];loading=null}
 })();return loading
}
function normalizeText(text) {
  let s = text.normalize("NFC");
  let out = "";
  for (const ch of s) out += (ch in CHAR_MAP) ? CHAR_MAP[ch] : ch;
  out = out.replace(/[\u064b-\u064d\u0652-\u065f\u0670]/g, "");
  out = out.replace(/\.{3,}/g, "…").replace(/-{2,}|\s-\s/g, "—");
  out = out.replace(/\u200c+/g, "\u200c").replace(/\s+\u200c|\u200c\s+/g, " ");
  return out.replace(/\s+/g, " ").trim();
}

function splitSentences(text) {
  const cleaned = text.replace(/[\s\ufeff]+/g, " ").trim();
  if (!cleaned) return [];
  const raw = cleaned.split(/(?<=[.!؟?…]["')\]»]?)\s+/).map(s => s.trim()).filter(s => /[\p{L}\p{N}]/u.test(s));
  // Split long sentences (> 95 chars) at commas/semicolons so first audio streams in ~120ms!
  const out = [];
  for (const s of raw) {
    if (s.length <= 95) { out.push(s); continue; }
    const clauses = s.split(/(?<=[،,؛;:—])\s+/).map(c => c.trim()).filter(c => /[\p{L}\p{N}]/u.test(c));
    if (clauses.length > 1) out.push(...clauses);
    else out.push(s);
  }
  return out;
}

function ensureMark(text) {
  const s = text.trim();
  if (!s) return s;
  return ".!؟?…،,;؛:".includes(s.slice(-1)) ? s : s + ".";
}

function splitPunctChunks(text) {
  const pieces = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (!PUNCTUATION.has(ch)) continue;
    const prev = i > 0 ? text[i - 1] : "";
    const nxt = i + 1 < text.length ? text[i + 1] : "";
    if (ch === "'" && /[A-Za-z0-9]/.test(prev) && /[A-Za-z0-9]/.test(nxt)) continue;
    if (".,:".includes(ch) && /\d/.test(prev) && /\d/.test(nxt)) continue;
    const seg = text.slice(start, i).trim();
    if (seg) pieces.push([false, seg]);
    pieces.push([true, ch]);
    start = i + 1;
  }
  const tail = text.slice(start).trim();
  if (tail) pieces.push([false, tail]);
  return pieces;
}

function splitLangSpans(piece) {
  const hasFa = /[\u0600-\u06FF]/.test(piece);
  const hasEn = /[A-Za-z]/.test(piece);
  if (hasFa && !hasEn) return [["fa", piece]];
  if (hasEn && !hasFa) return [["en", piece]];
  if (!hasFa && !hasEn) return [["fa", piece]];
  const spans = [];
  let cur = null, buf = [];
  for (const tok of piece.split(/\s+/)) {
    const lang = /[\u0600-\u06FF]/.test(tok) ? "fa" : (/[A-Za-z]/.test(tok) ? "en" : (cur || "fa"));
    if (cur && lang !== cur) { spans.push([cur, buf.join(" ")]); buf = []; }
    cur = lang; buf.push(tok);
  }
  if (buf.length && cur) spans.push([cur, buf.join(" ")]);
  return spans;
}

function byt5Encode(text) {
  const bytes = utf8Enc.encode(text);
  const out = new BigInt64Array(bytes.length + 1);
  for (let i = 0; i < bytes.length; i++) out[i] = BigInt(bytes[i] + 3);
  out[bytes.length] = 1n;
  return out;
}

function byt5Decode(ids) {
  const bytes = [];
  for (const id of ids) if (id >= 3 && id <= 258) bytes.push(id - 3);
  return utf8Dec.decode(new Uint8Array(bytes)).trim();
}

async function runFaG2P(clause, maxLen = 256) {
  const inIds = byt5Encode(clause);
  const srcLen = inIds.length;
  const attn = new BigInt64Array(srcLen).fill(1n);
  const encOut = await g2pEncSess.run({
    input_ids: new ort.Tensor("int64", inIds, [1, srcLen]),
    attention_mask: new ort.Tensor("int64", attn, [1, srcLen]),
  });
  const encHidden = encOut.encoder_hidden_states;
  const attnTensor = new ort.Tensor("int64", attn, [1, srcLen]);
  const decIds = [0];
  for (let step = 0; step < maxLen; step++) {
    if(active!==null&&cancelledId===active)throw Error("STOPPED");
    const dTensor = new ort.Tensor("int64", BigInt64Array.from(decIds.map(BigInt)), [1, decIds.length]);
    const decOut = await g2pDecSess.run({
      decoder_input_ids: dTensor, encoder_hidden_states: encHidden, encoder_attention_mask: attnTensor,
    });
    const logits = decOut.logits.data;
    const vocab = decOut.logits.dims[2];
    const off = (decIds.length - 1) * vocab;
    let bestId = 0, bestVal = -Infinity;
    for (let v = 0; v < vocab; v++) {
      if (logits[off + v] > bestVal) { bestVal = logits[off + v]; bestId = v; }
    }
    if (bestId === 1) break;
    decIds.push(bestId);
  }
  return byt5Decode(decIds.slice(1));
}

function repr1ToWords(repr1) {
  const words = [];
  for (const rawW of repr1.trim().split(/\s+/)) {
    if (!rawW) continue;
    const m = rawW.match(/^(.*?)-(ye|e)$/);
    let stem = m && m[1] ? m[1].replace(/-/g, "") : rawW.replace(/-/g, "");
    const ez = m && m[1] ? m[2] : "";
    if (stem.length >= 2 && stem[0] === "?" && "aAeoiu".includes(stem[1])) stem = stem.slice(1);
    const phones = [];
    for (let i = 0; i < stem.length; i++) {
      if (i + 1 < stem.length && stem[i] === "z" && stem[i + 1] === "h") { phones.push(["ʒ", 0]); i++; continue; }
      const ipa = REPR1_TO_IPA[stem[i]];
      if (ipa) phones.push([ipa, 0]);
    }
    for (let i = phones.length - 1; i >= 0; i--) {
      if (VOWELS.has(phones[i][0])) { phones[i][1] = 1; break; }
    }
    if (ez) {
      for (const ch of ez) {
        const ipa = REPR1_TO_IPA[ch];
        if (ipa) phones.push([ipa, VOWELS.has(ipa) ? 2 : 0]);
      }
    }
    if (phones.length) words.push(phones);
  }
  return words;
}

function enRuleFallback(word) {
  const out = [];
  for (let i = 0; i < word.length;) {
    const r = word.slice(i);
    if (r.startsWith("tion")) { out.push("ʃ", "ə", "n"); i += 4; }
    else if (r.startsWith("ch")) { out.push("tʃ"); i += 2; }
    else if (r.startsWith("sh")) { out.push("ʃ"); i += 2; }
    else if (r.startsWith("th")) { out.push("θ"); i += 2; }
    else if (r.startsWith("ph")) { out.push("f"); i += 2; }
    else if (r.startsWith("ng")) { out.push("ŋ"); i += 2; }
    else if (r.startsWith("ee") || r.startsWith("ea")) { out.push("iː"); i += 2; }
    else if (r.startsWith("oo")) { out.push("uː"); i += 2; }
    else if (r.startsWith("ou") || r.startsWith("ow")) { out.push("aʊ"); i += 2; }
    else if (r.startsWith("ai") || r.startsWith("ay")) { out.push("eɪ"); i += 2; }
    else if (r.startsWith("ck")) { out.push("k"); i += 2; }
    else {
      const m = { a:"æ",b:"b",c:"k",d:"d",e:"ɛ",f:"f",g:"ɡ",h:"h",i:"ɪ",j:"dʒ",k:"k",l:"l",m:"m",n:"n",o:"ɑː",p:"p",q:"k",r:"ɹ",s:"s",t:"t",u:"ʌ",v:"v",w:"w",x:"k s",y:"j",z:"z" }[word[i]];
      if (m) out.push(...m.split(" "));
      i++;
    }
  }
  return out.join(" ");
}

function englishToWords(span) {
  const spaced = span.replace(/([a-z])([A-Z])/g, "$1 $2");
  const words = [];
  for (const m of spaced.matchAll(/[A-Za-z]+(?:'[A-Za-z]+)?/g)) {
    const w = m[0], low = w.toLowerCase();
    let ipaStr = enLex.get(low);
    if (!ipaStr) {
      if ((w.length >= 2 && w.length <= 4 && w === w.toUpperCase() && !/[AEIOU]/.test(w)) || ["AI","UI","UX","ID","OS","TV","PC","OK","FT"].includes(w)) {
        ipaStr = [...low].map(c => EN_LETTERS[c] || "").filter(Boolean).join(" ");
      } else if (low.endsWith("s") && enLex.has(low.slice(0, -1))) {
        ipaStr = enLex.get(low.slice(0, -1)) + " z";
      } else if (low.endsWith("ing") && (enLex.has(low.slice(0, -3)) || enLex.has(low.slice(0, -3) + "e"))) {
        ipaStr = (enLex.get(low.slice(0, -3)) || enLex.get(low.slice(0, -3) + "e")) + " ɪ ŋ";
      } else if (low.endsWith("ed") && (enLex.has(low.slice(0, -2)) || enLex.has(low.slice(0, -2) + "e"))) {
        ipaStr = (enLex.get(low.slice(0, -2)) || enLex.get(low.slice(0, -2) + "e")) + " d";
      } else {
        ipaStr = enRuleFallback(low);
      }
    }
    const units = [];
    for (let u of ipaStr.split(/\s+/)) {
      if (!u) continue;
      let lvl = 0;
      if (u.startsWith("ˈ")) { lvl = 1; u = u.slice(1); }
      else if (u.startsWith("ˌ")) { lvl = 2; u = u.slice(1); }
      if (PHONE_SET.has(u)) units.push([u, lvl]);
    }
    if (units.length) words.push(units);
  }
  return words;
}

async function phonemizeSentence(sentence) {
  const norm = normalizeText(ensureMark(sentence));
  const pChunks = splitPunctChunks(norm);
  const syms = [BOS], stress = [0];
  for (const [isPunct, val] of pChunks) {
    if (isPunct) {
      if (syms[syms.length - 1] !== val && val in SYMBOL_TO_ID) { syms.push(val); stress.push(0); }
      continue;
    }
    for (const [lang, span] of splitLangSpans(val)) {
      const words = lang === "fa" ? repr1ToWords(await runFaG2P(span)) : englishToWords(span);
      for (const w of words) {
        const prev = syms[syms.length - 1];
        if (PHONE_SET.has(prev) || prev === UNK) { syms.push(SP); stress.push(0); }
        for (const [ph, lvl] of w) {
          syms.push(PHONE_SET.has(ph) ? ph : UNK);
          stress.push(PHONE_SET.has(ph) ? lvl : 0);
        }
      }
    }
  }
  syms.push(EOS); stress.push(0);
  if (!syms.some(s => PHONE_SET.has(s))) return null;
  return { syms, ids: syms.map(s => SYMBOL_TO_ID[s]), stress };
}

function limitPeak(wave) {
  let m = 0;
  for (let i = 0; i < wave.length; i++) { const a = Math.abs(wave[i]); if (a > m) m = a; }
  if (m <= PEAK || m === 0) return wave;
  const sc = PEAK / m, out = new Float32Array(wave.length);
  for (let i = 0; i < wave.length; i++) out[i] = wave[i] * sc;
  return out;
}


function normalizeDigits(t){
 const units=['صفر','یک','دو','سه','چهار','پنج','شش','هفت','هشت','نه','ده','یازده','دوازده','سیزده','چهارده','پانزده','شانزده','هفده','هجده','نوزده'];
 const tens=['','','بیست','سی','چهل','پنجاه','شصت','هفتاد','هشتاد','نود'];
 const hundreds=['','صد','دویست','سیصد','چهارصد','پانصد','ششصد','هفتصد','هشتصد','نهصد'];
 function card(n){if(n<20)return units[n];if(n<100)return tens[Math.floor(n/10)]+(n%10?' و '+card(n%10):'');if(n<1000)return hundreds[Math.floor(n/100)]+(n%100?' و '+card(n%100):'');return (n<2000?'هزار':card(Math.floor(n/1000))+' هزار')+(n%1000?' و '+card(n%1000):'')}
 return t.replace(/[0-9۰-۹٠-٩]+/gu,(s,at,all)=>{
  const d=[...s].map(x=>'۰۱۲۳۴۵۶۷۸۹'.includes(x)?'۰۱۲۳۴۵۶۷۸۹'.indexOf(x):'٠١٢٣٤٥٦٧٨٩'.includes(x)?'٠١٢٣٤٥٦٧٨٩'.indexOf(x):Number(x)).join('');
  const before=all.slice(0,at),after=all.slice(at+s.length);
  const code=/[0-9۰-۹٠-٩][-/:.٫]$/u.test(before)||/^[-/:.٫][0-9۰-۹٠-٩]/u.test(after);
  return ' '+(!code&&d.length<=4&&(d.length===1||d[0]!=='0')?card(Number(d)):[...d].map(x=>units[Number(x)]).join(' '))+' '
 }).replace(/٫/g,' ممیز ');
}
function speechPlan(text){
 const t=normalizeDigits(text.replace(/https?:\/\/\S+/g,' ').replace(/[*#_`]/g,' ').replace(/[\p{Extended_Pictographic}]/gu,' ').replace(/\r?\n/g,'؛ ')).replace(/\s+/g,' ').trim();
 const out=[];
 for(const raw of t.match(/[^،؛؟.!?,;:]+[،؛؟.!?,;:]*/gu)||[]){
  const phrase=raw.trim();if(!/[\p{L}]/u.test(phrase))continue;let part='';
  for(const word of phrase.split(/\s+/u)){if(word.length>110)throw Error('TEXT_TOO_LONG');const next=part?part+' '+word:word;if(part&&next.length>100){out.push({text:part,pause:65});part=word}else part=next}
  if(part){const end=part.slice(-1);out.push({text:part,pause:/[؟.!?]/.test(end)?320:/[؛;:]/.test(end)?240:/[،,]/.test(end)?145:90})}
 }
 if(!out.length||out.length>75)throw Error('TEXT_TOO_LONG');return out
}

self.onmessage=async e=>{
 const m=e.data||{},id=m.id;
 if(m.type==='cancel'){cancelledId=id;return}
 if(m.type==='check'){postMessage({type:'cache_status',id,installed:await isCached()});return}
 if(m.type==='install'){try{await loadAll(true);postMessage({type:'ready',id})}catch(err){postMessage({type:'error',id,message:String(err.message||err)})}return}
 if(m.type!=='speak')return;
 if(active!==null){postMessage({type:'error',id,message:'BUSY'});return}
 active=id;cancelledId=-1;
 try{
  if(typeof m.text!=='string'||!m.text.trim()||m.text.length>3500)throw Error('TEXT_TOO_LONG');
  await loadAll(false);
  const plan=speechPlan(m.text),speed=Math.max(.85,Math.min(1.15,Number(m.speed)||.96)),pauseScale=Math.max(.45,Math.min(1.9,Number(m.pauseScale)||1));
  let total=0,i=0;const start=performance.now();
  for(const clause of plan){
   if(cancelledId===id)return;
   const ph=await phonemizeSentence(clause.text);
   if(!ph||ph.ids.length>512)throw Error('UNSUPPORTED_PHONEMES');
   const n=ph.ids.length, result=await ttsSess.run({
    tokens:new ort.Tensor('int64',BigInt64Array.from(ph.ids.map(BigInt)),[1,n]),
    stress:new ort.Tensor('int64',BigInt64Array.from(ph.stress.map(BigInt)),[1,n]),
    voice:new ort.Tensor('int64',BigInt64Array.from([BigInt(VOICE_ID)]),[1]),
    speed:new ort.Tensor('float32',Float32Array.from([speed]),[1]),
    pitch_shift:new ort.Tensor('float32',Float32Array.from([0]),[1]),
    pitch_range:new ort.Tensor('float32',Float32Array.from([1.08]),[1])
   });
   if(cancelledId===id)return;
   const w=result.audio.data;if(!w?.length||w.length>24000*35||!w.every(Number.isFinite))throw Error('INVALID_AUDIO');
   const samples=new Float32Array(limitPeak(w));total+=samples.length;if(total>24000*200)throw Error('AUDIO_LIMIT');
   postMessage({type:'chunk',id,index:i++,audio:samples,sampleRate:SAMPLE_RATE,pauseMs:Math.round(clause.pause*pauseScale),firstMs:performance.now()-start},[samples.buffer]);
   for(const v of Object.values(result))try{v.dispose()}catch{}
  }
  if(!i)throw Error('INVALID_AUDIO');
  postMessage({type:'done',id,samples:total});
 }catch(err){if(cancelledId!==id)postMessage({type:'error',id,message:String(err.message||err)})}
 finally{active=null}
};
