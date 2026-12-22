// Kamu İlan Portalı (kamuilan.sbb.gov.tr) PDF'lerini kadro kadro okur.
export const ILLER="Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kırıkkale,Kırklareli,Kırşehir,Kilis,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak".split(",");
const kc=s=>(s||"").toLocaleLowerCase("tr").replace(/[â]/g,"a").replace(/[î]/g,"i").replace(/[û]/g,"u");
const AY="ocak,şubat,mart,nisan,mayıs,haziran,temmuz,ağustos,eylül,ekim,kasım,aralık".split(",");
// "GEREDE BELEDİYE BAŞKANLIĞI | 1 MEMUR ALACAK ( 6 Ocak - 8 Ocak)" -> kurum, iş, tarihler
export function baslik(b,bugun){
  const m=b.match(/^(.*?)\s*\|\s*(.*?)\s*\|?\s*\(?\s*(\d{1,2}) (\S+) - (\d{1,2}) ([^\s)]+)\s*\)?$/);if(!m)return null;
  const [Y,A]=bugun.split("-").map(Number),t=(g,a)=>{const i=AY.indexOf(kc(a))+1;if(!i)return null;return (i<A-6?Y+1:i>A+6?Y-1:Y)+"-"+String(i).padStart(2,"0")+"-"+String(g).padStart(2,"0")};
  const bas=t(m[3],m[4]),bit=t(m[5],m[6]);return bas&&bit?{kurum:m[1].trim(),is:m[2].trim(),bas,bit}:null}
export const akademik=b=>/ÖĞRETİM|ARAŞTIRMA GÖREVLİSİ|PROFESÖR|DOÇENT/.test(b.toLocaleUpperCase("tr"));
export const anahtar=b=>{let h=5381;for(const c of kc(b).replace(/[^a-zçğıöşü0-9]/g,""))h=(h*33^c.charCodeAt(0))>>>0;return "sbb-"+h.toString(36)};
// pdf.js metin parçalarını satırlara böler
export function satirla(items){const L=[];for(const t of items){if(!t.str||!t.str.trim())continue;const y=t.transform[5],x=t.transform[4];let l=L.find(q=>Math.abs(q.y-y)<3.5);if(!l)L.push(l={y,t:[]});l.t.push([x,t.str,x+(t.width||0)])}
  L.sort((a,b)=>b.y-a.y);
  // bitişik parçalar tek kelimedir ("fak" + "ültelerin"), arada boşluk varsa ayrı tutulur
  L.forEach(l=>{l.t.sort((a,b)=>a[0]-b[0]);const o=[];for(const t of l.t){const p=o[o.length-1];if(p&&t[0]-p[2]<1.2){p[1]+=t[1];p[2]=Math.max(p[2],t[2])}else o.push([...t])}l.t=o.map(t=>[Math.round(t[0]),t[1].replace(/\s+/g," ").trim()]).filter(t=>t[1])});return L.filter(l=>l.t.length)}
const BASLIK=/^(sıra|no|s\.?\s?no|kadro|kadrosu|pozisyon|[uü]nvanı?|hizmet|sınıfı?|derecesi?|adedi?|niteliği?|nitelikleri|cinsiyeti?|kpss|puan|türü|taban|puanı|asgari|en az)$/;
export function cozumle(sayfalar,meta){
  const S=[];sayfalar.forEach((L,s)=>L.forEach(l=>S.push({y:l.y-s*1200,t:l.t})));
  const duz=S.map(l=>l.t.map(t=>t[1]).join(" ")).join("\n").replace(/[ \t]+/g," "),T=duz.replace(/\n/g," ");
  const m1=T.slice(0,1500).match(/([A-ZÇĞİÖŞÜ][a-zçğıöşüA-ZÇĞİÖŞÜ]+)\s+[İi][Ll][İi]\b/),bul=s=>ILLER.find(i=>new RegExp("(^|[^a-zçğıöşü])"+kc(i)+"($|[^a-zçğıöşü])").test(kc(s)));
  const il=m1&&ILLER.find(i=>kc(i)==kc(m1[1]))||bul(meta.kurum)||null;
  let sinav=null;for(const m of T.matchAll(/(\d{1,2})[./](\d{1,2})[./](20\d{2})[^.]{0,60}saat/gi)){if(!/sınav/i.test(T.slice(Math.max(0,m.index-260),m.index)))continue;const t=m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");if(t>meta.bit&&(!sinav||t<sinav))sinav=t}
  const ek=[];let m;
  if(m=T.match(/(?:[^.,;]{0,90})(\d{2})\s*(\([^)]*\))?\s*yaşını\s*(doldurmamış|bitirmemiş|tamamlamamış)/i))ek.push(m[0].trim()+" olmak");
  else if(m=T.match(/(?:[^.,;]{0,90})(\d{2})\s*(\([^)]*\))?\s*yaşından gün almamış/i))ek.push(m[0].trim()+" olmak");
  if(m=T.match(/erkeklerde en az\s*1[.,]\s?(\d{2})\s*(?:metre|m|cm)?[^0-9]{0,40}kadınlarda en az\s*1[.,]\s?(\d{2})/i))ek.push("Erkeklerde en az 1"+m[1]+" cm, kadınlarda en az 1"+m[2]+" cm boyunda olmak");
  if(/boyun(un)? 1 metreden fazla[^.]{0,120}10\s*(\([^)]*\)\s*)?(kg|kilogram)/i.test(T))ek.push("Boyun 1 metreden fazla kısmı ile kilosu arasında 10 kg'dan fazla fark olmamak");
  // tablo
  const alt=[],hi=S.findIndex(l=>l.t.some(t=>/nitel/i.test(kc(t[1]))&&t[1].length<40)&&S.some(q=>Math.abs(q.y-l.y)<45&&q.t.some(t=>/[uü]nvan/.test(kc(t[1])))));
  if(hi>=0){const hy=S[hi].y,H=S.filter(l=>Math.abs(l.y-hy)<45).flatMap(l=>l.t),hx=(re,d)=>{const a=H.filter(t=>re.test(kc(t[1]))&&t[1].length<40).map(t=>t[0]);return a.length?a[a.length-1]:d};
    const xU=hx(/[uü]nvan/,60),xS=hx(/sınıf/,xU+60),xA=hx(/^(kadro )?ade/,hx(/adedi|adet/,xS+80)),xN=S[hi].t.find(t=>/nitel/.test(kc(t[1])))[0],xC=hx(/cinsiyet/,xN+130),xP=hx(/tür/,xC+50);
    let son=S.length;for(let q=hi+1;q<S.length;q++){const s=S[q].t.map(t=>t[1]).join(" ");if(S[q].y<hy-10&&(/^(\S+ ){0,3}(BAŞVURU|GENEL|ÖZEL|ARANAN)\b.*ŞART/i.test(s)||(S[q].t[0][0]<xS-5&&S[q].t[0][1].length>45))){son=q;break}}
    const G=S.slice(hi+1,son).filter(l=>l.y<hy-4&&!l.t.every(t=>kc(t[1]).split(" ").every(w=>BASLIK.test(w)))),an=[];
    G.forEach((l,q)=>{const t=l.t.find(t=>t[0]>xC-5&&/^(KPSS\s?)?\(?P\s?-?\d{1,3}\)?/.test(t[1]));if(t&&!an.some(a=>Math.abs(G[a.q].y-l.y)<9))an.push({q,tur:t[1].match(/P\s?-?(\d{1,3})/)[1],x:t[0]})});
    const nit=l=>l.t.filter(t=>t[0]>xA+8&&t[0]<xC-6&&!/^\/?\s*(kadın|erkek)\s*(\/\s*(kadın|erkek)?)?$/.test(kc(t[1]))&&!/^\d{1,3}$/.test(t[1]));
    // Hücre metni dikeyde ortalıdır: satırlar, ortası puan türünün hizasına en yakın düşecek biçimde bölünür
    const NL=G.map((l,q)=>({q,y:l.y,m:nit(l).map(t=>t[1]).join(" ")})).filter(l=>l.m),N=NL.length,A=an.length,sinir=[];
    if(A&&N>=A){const D=Array.from({length:A+1},()=>Array(N+1).fill(Infinity)),Q=Array.from({length:A+1},()=>Array(N+1).fill(0));D[0][0]=0;
      for(let k=1;k<=A;k++)for(let e=k;e<=N;e++)for(let b=Math.max(k-1,e-40);b<e;b++){if(D[k-1][b]==Infinity)continue;const f=Math.min(Math.abs((NL[b].y+NL[e-1].y)/2-G[an[k-1].q].y),60),kes=b>0&&!/[.,;]\s*$/.test(NL[b-1].m)?14:0,v=D[k-1][b]+f*f/10+kes;if(v<D[k][e]){D[k][e]=v;Q[k][e]=b}}
      let e=N;while(e>A&&D[A][e]==Infinity)e--;for(let k=A;k>0;k--){sinir[k-1]=[Q[k][e],e];e=Q[k][e]}}
    an.forEach((a,k)=>{if(!sinir[k])return;const HL=NL.slice(...sinir[k]),y=G[a.q].y,ust=Math.max(HL[0].y,y)+3,alt_=Math.min(HL[HL.length-1].y,y)-3,B=G.filter(l=>l.y<=ust&&l.y>=alt_),yakin=B.filter(l=>Math.abs(l.y-y)<28);
      const unvan=B.flatMap(l=>l.t.filter(t=>t[0]>=xU-14&&t[0]<xS-6)).map(t=>t[1]).join(" ").replace(/^\d+\s*/,"").replace(/\s+/g," ").replace(/\s*GİH|\s*TH$/g,"").trim();
      const metin=HL.map(l=>l.m).join(" ").replace(/\s+/g," ");
      const say=yakin.flatMap(l=>l.t.filter(t=>t[0]>xS-5&&t[0]<=xA+22&&/^\d{1,3}$/.test(t[1]))).sort((p,q)=>q[0]-p[0])[0];
      const sag=yakin.flatMap(l=>l.t.filter(t=>t[0]>xC-22)).map(t=>t[1]).join(" "),cs=kc(sag),c=/kadın/.test(cs)&&/erkek/.test(cs)?"":/kadın/.test(cs)?"Kadın":/erkek/.test(cs)?"Erkek":"";
      const p=sag.replace(/P\s?-?\d{1,3}/g," ").match(/\b([4-9]\d)([.,]\d+)?\b/);
      if(!metin||!/mezun|bitir/.test(kc(metin)))return;
      alt.push({ilanBaslik:(unvan||meta.is)+(c?" ("+c+")":""),unvan:"",ilanMetni:["ÖZEL ŞARTLAR",...metin.split(/\s[-–•](?=\s?[A-ZÇĞİÖŞÜ])/).map(x=>x.replace(/^[-–•]\s*/,"").trim()),...(p?["KPSS P"+a.tur+" puan türünden en az "+p[1]+" puan almak"]:["KPSS P"+a.tur]),...ek].join("\n"),kontenjanList:[{il:il||"?",kontenjan:say?+say[1]:0}]})})}
  const top=alt.reduce((t,a)=>t+a.kontenjanList[0].kontenjan,0),ist=+((meta.is.match(/\d+/)||[])[0]||0);
  return{il,sinav,alt,uzunluk:T.length,ek,tam:!!alt.length&&(!ist||top==ist),top,ist}}
