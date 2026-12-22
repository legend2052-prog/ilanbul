// Bilgisayardan gelen Kamu İlan Portalı dosyalarını okuyup kamu.js üretir.
// Kullanım: node isle.mjs <ham klasörü>   (klasörde liste.txt ve <kimlik>.pdf dosyaları)
import fs from "fs";import path from "path";import {baslik,akademik,anahtar,satirla,cozumle} from "./kamu.mjs";
const ham=process.argv[2],kok=path.resolve(import.meta.dirname,".."),oku=f=>fs.existsSync(f)?fs.readFileSync(f,"utf8"):"";
const bugun=new Date(Date.now()+3*36e5).toISOString().slice(0,10);
const varlik=s=>s.replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n)).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCharCode(parseInt(n,16))).replace(/&nbsp;/g," ").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,"&");
export const metin=h=>varlik(h.replace(/<\/?br\s*\/?>|<\/p>\s*<p[^>]*>/gi," | ").replace(/<[^>]+>/g,"")).replace(/\s+/g," ").trim();
export function kayit(b,sonuc,osym){const m=baslik(b,bugun);if(!m)return null;const r=sonuc||{alt:[],tam:false,ek:[]};
  return{g:anahtar(b),c:osym?"ÖSYM merkezi yerleştirme":"Kamu İlan Portalı",kamu:1,i:{kurumAdi:m.kurum,ilanBaslik:m.is,basTarih:m.bas+"T00:00:00",bitTarih:m.bit+"T23:59:59",...(r.sinav?{sinavTarih:r.sinav}:{}),ilanMetni:""},a:r.tam?r.alt:[]}}
async function main(){
  const pdf=await import("pdfjs-dist/legacy/build/pdf.mjs"),w={};new Function("window",oku(path.join(kok,"kamu.js")))(w);
  const eski=new Map((w.KAMU||[]).map(v=>[v.g,v])),islenen=new Set(oku(path.join(kok,"islenen.txt")).split("\n").filter(Boolean)),yeniIs=[],cikti=[],yeni=[];let okunan=0,bos=0;
  const L=oku(path.join(ham,"liste.txt")).split(/\r?\n/).filter(Boolean).map(l=>{const q=l.indexOf("\t");return[l.slice(0,q),metin(l.slice(q+1))]});
  if(L.length<20)throw new Error("Liste çok kısa ("+L.length+"), kamu.js değiştirilmedi.");
  for(const [id,b] of L){if(!/^[0-9a-f]{32}$/.test(id))continue;if(akademik(b)||/iptal ilanı|düzeltme ilanı|süre uzatım/i.test(b.toLocaleLowerCase("tr"))){islenen.add(id);yeniIs.push(id);continue}
    const f=path.join(ham,id+".pdf"),g=anahtar(b);let v=eski.get(g);if(cikti.some(x=>x.g==g)){islenen.add(id);yeniIs.push(id);continue}
    if(fs.existsSync(f)){try{const d=await pdf.getDocument({data:new Uint8Array(fs.readFileSync(f)),verbosity:0}).promise,S=[];
        for(let s=1;s<=Math.min(d.numPages,12);s++)S.push(satirla((await (await d.getPage(s)).getTextContent()).items));
        const T=S.flat().map(l=>l.t.map(t=>t[1]).join(" ")).join(" "),m=baslik(b,bugun);if(!m)continue;
        const r=cozumle(S,m),osym=/ÖSYM KODU|ais\.osym\.gov\.tr/.test(T)&&/tercih/i.test(T);v=kayit(b,r,osym);okunan++;if(!v.a.length)bos++;islenen.add(id)}
      catch(e){console.log("okunamadı:",b.slice(0,60),e.message);v=v||kayit(b,null);islenen.add(id)}
      if(!eski.has(g)&&eski.size)yeni.push(g)}
    if(!v)continue; // dosyası henüz gelmedi
    yeniIs.push(id);cikti.push(v)}
  const kalan=yeniIs.filter(i=>islenen.has(i));
  fs.writeFileSync(path.join(kok,"kamu.js"),"window.KAMUYENI="+JSON.stringify(yeni)+";\nwindow.KAMU=[\n"+cikti.map(v=>JSON.stringify(v)).join(",\n")+"\n];\n");
  fs.writeFileSync(path.join(kok,"islenen.txt"),kalan.join("\n")+"\n");
  console.log(`${L.length} satır, ${cikti.length} ilan, bu sefer okunan ${okunan}, kadrosu çıkmayan ${bos}, yeni ${yeni.length}`)}
if(process.argv[1]&&path.resolve(process.argv[1])==import.meta.filename)main().catch(e=>{console.error(e.message);process.exit(1)});
