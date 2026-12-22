// Üyelere, bilgilerine uyan ve daha önce bildirilmemiş kadroları e-postayla yollar.
// Anahtarlar yalnızca GitHub "Secrets" içinden gelir. Günlükler herkese açık olduğu için kişi bilgisi yazdırılmaz.
import fs from "fs";import path from "path";
const E=process.env,U=(E.SUPABASE_URL||"").replace(/\/$/,""),S=E.SUPABASE_GIZLI,B=E.BREVO_ANAHTAR,KIMDEN=E.GONDEREN;
if(!U||!S||!B||!KIMDEN){console.log("Üyelik ayarlanmamış, bildirim atlandı.");process.exit(0)}
const kok=path.resolve(import.meta.dirname,".."),w={},oku=f=>fs.readFileSync(path.join(kok,f),"utf8");
for(const f of["ilanlar.js","kamu.js"])new Function("window",oku(f))(w);
const {birlestir,kadrolar,esle}=new Function(oku("eslestir.js")+";return{birlestir,kadrolar,esle}")();
const SITE=E.SITE||"https://legend2052-prog.github.io/ilanbul/",EPOSTA=E.EPOSTA_API||"https://api.brevo.com/v3/smtp/email";
const h={apikey:S,"Content-Type":"application/json",...(S.startsWith("eyJ")?{Authorization:"Bearer "+S}:{})};
const ist=async(y,o={})=>{const r=await fetch(U+y,{...o,headers:{...h,...o.headers}});if(!r.ok)throw new Error("Supabase "+r.status);const t=await r.text();return t?JSON.parse(t):null};
const sayfa=async y=>{const o=[];for(let n=0;;n+=1000){const j=await ist(y+(y.includes("?")?"&":"?")+`limit=1000&offset=${n}`);o.push(...j);if(j.length<1000)return o}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),tar=t=>t.slice(8,10)+"."+t.slice(5,7)+"."+t.slice(0,4);
const bug=new Date(Date.now()+3*36e5).toISOString().slice(0,19),K=kadrolar(birlestir(w.ILANLAR||[],w.KAMU),bug);
const eposta=new Map();for(let n=1;;n++){const j=await ist(`/auth/v1/admin/users?page=${n}&per_page=200`);for(const u of j.users)if(u.email&&(u.email_confirmed_at||u.confirmed_at))eposta.set(u.id,u.email);if(j.users.length<200)break}
const P=await sayfa("/rest/v1/profiller?select=id,bilgi&bildirim=eq.true&order=id"),G=new Set((await sayfa("/rest/v1/gonderilen?select=kisi,kadro&order=kisi,kadro")).map(g=>g.kisi+g.kadro));
let giden=0,hata=0;
for(const p of P){if(giden>=250)break;const kime=eposta.get(p.id),b=p.bilgi;if(!kime||b.ogr==null||!Array.isArray(b.iller)||!Array.isArray(b.ehl))continue;
 let U1;try{U1=K.map(k=>({k,e:esle(k.r,k.v.i,b),id:k.v.g+":"+k.n})).filter(x=>x.e.s<3&&!G.has(p.id+x.id))}catch{hata++;continue}
 if(!U1.length)continue;U1.sort((a,b)=>a.e.s-b.e.s||a.k.v.i.bitTarih.localeCompare(b.k.v.i.bitTarih));
 const li=x=>`<li style="margin-bottom:12px"><b>${esc(x.k.a.ilanBaslik)}</b><br>${esc(x.k.v.i.kurumAdi)}<br>${x.k.v.i.basTarih.slice(0,10)>bug.slice(0,10)?`Başvuru ${tar(x.k.v.i.basTarih)} - ${tar(x.k.v.i.bitTarih)}`:`Son gün ${tar(x.k.v.i.bitTarih)}`}${x.e.eks.length?`<br>Eksik: ${esc(x.e.eks.join("; ").slice(0,300))}`:""}</li>`;
 const g1=U1.filter(x=>x.e.s==1),g2=U1.filter(x=>x.e.s==2);
 const html=`<div style="font:16px/1.5 Arial,sans-serif"><p>Bilgilerine uyan yeni kamu ilanları var.</p>${g1.length?`<h3>Uygun</h3><ul>${g1.slice(0,40).map(li).join("")}</ul>`:""}${g2.length?`<h3>Belgesi eksik</h3><ul>${g2.slice(0,20).map(li).join("")}</ul>`:""}<p><a href="${SITE}">Sitede aç</a></p><p style="color:#666;font-size:13px">Şartlar otomatik okunur, hata olabilir. Başvurmadan önce resmî ilanı oku. Bu site resmî bir kurumun sitesi değildir. Bildirimi sitedeki "Üyeliğin" bölümünden kapatabilirsin.</p></div>`;
 try{const r=await fetch(EPOSTA,{method:"POST",headers:{"api-key":B,"Content-Type":"application/json"},body:JSON.stringify({sender:{name:"İlan Bul",email:KIMDEN},to:[{email:kime}],subject:`Sana uyan ${U1.length} yeni kadro`,htmlContent:html})});if(!r.ok)throw 0;
  await ist("/rest/v1/gonderilen?on_conflict=kisi,kadro",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify(U1.map(x=>({kisi:p.id,kadro:x.id})))});giden++}catch{hata++}}
console.log(`${P.length} üye, ${giden} e-posta gitti, ${hata} hata`);if(hata&&!giden)process.exit(1);
