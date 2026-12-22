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
export function satirla(items){const L=[];for(const t of items){if(!t.str||!t.str.trim())continue;const y=t.transform[5],x=t.transform[4];let l=L.find(q=>Math.abs(q.y-y)<3.5);if(!l)L.push(l={y,t:[]});l.t.push([Math.round(x),t.str.trim()])}
  L.sort((a,b)=>b.y-a.y);L.forEach(l=>l.t.sort((a,b)=>a[0]-b[0]));return L}
const BASLA=/^[-–•*]?\s*(yükseköğretim|ortaöğretim|orta öğretim|lisans|ön\s?lisans|herhangi|üniversite|lise|fakülte|en az (dört|4|iki|2) yıllık|meslek)/;
export function cozumle(sayfalar,meta){
  const S=[];sayfalar.forEach((L,s)=>L.forEach(l=>S.push({y:l.y-s*1200,t:l.t})));
  const duz=S.map(l=>l.t.map(t=>t[1]).join(" ")).join("\n").replace(/[ \t]+/g," "),T=duz.replace(/\n/g," ");
  const m1=T.slice(0,1500).match(/([A-ZÇĞİÖŞÜ][a-zçğıöşüA-ZÇĞİÖŞÜ]+)\s+[İi][Ll][İi]\b/),bul=s=>ILLER.find(i=>new RegExp("(^|[^a-zçğıöşü])"+kc(i)+"($|[^a-zçğıöşü])").test(kc(s)));
  const il=m1&&ILLER.find(i=>kc(i)==kc(m1[1]))||bul(meta.kurum)||null;
  let sinav=null;for(const m of T.matchAll(/sınav[^.]{0,220}?(\d{1,2})[./](\d{1,2})[./](20\d{2})/gi)){const t=m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");if(t>meta.bit&&(!sinav||t<sinav))sinav=t}
  const ek=[];let m;
  if(m=T.match(/(?:[^.,;]{0,90})(\d{2})\s*(\([^)]*\))?\s*yaşını\s*(doldurmamış|bitirmemiş|tamamlamamış)/i))ek.push(m[0].trim()+" olmak");
  else if(m=T.match(/(?:[^.,;]{0,90})(\d{2})\s*(\([^)]*\))?\s*yaşından gün almamış/i))ek.push(m[0].trim()+" olmak");
  if(m=T.match(/erkeklerde en az\s*1[.,]\s?(\d{2})\s*(?:metre|m|cm)?[^0-9]{0,40}kadınlarda en az\s*1[.,]\s?(\d{2})/i))ek.push("Erkeklerde en az 1"+m[1]+" cm, kadınlarda en az 1"+m[2]+" cm boyunda olmak");
  if(/boyun(un)? 1 metreden fazla[^.]{0,120}10\s*(\([^)]*\)\s*)?(kg|kilogram)/i.test(T))ek.push("Boyun 1 metreden fazla kısmı ile kilosu arasında 10 kg'dan fazla fark olmamak");
  // tablo
  const alt=[],hi=S.findIndex(l=>l.t.some(t=>/nitel/i.test(kc(t[1]))&&t[1].length<40)&&S.some(q=>Math.abs(q.y-l.y)<45&&q.t.some(t=>/unvan/.test(kc(t[1])))));
  if(hi>=0){const hy=S[hi].y,H=S.filter(l=>Math.abs(l.y-hy)<45).flatMap(l=>l.t),hx=(re,d)=>{const a=H.filter(t=>re.test(kc(t[1]))&&t[1].length<40).map(t=>t[0]);return a.length?a[a.length-1]:d};
    const xU=hx(/unvan/,60),xS=hx(/sınıf/,xU+60),xA=hx(/^(kadro )?ade/,hx(/adedi|adet/,xS+80)),xN=S[hi].t.find(t=>/nitel/.test(kc(t[1])))[0],xC=hx(/cinsiyet/,xN+130),xP=hx(/tür/,xC+50);
    let son=S.length;for(let q=hi+1;q<S.length;q++){const s=S[q].t.map(t=>t[1]).join(" ");if(S[q].y<hy-10&&(/^(\S+ ){0,3}(BAŞVURU|GENEL|ÖZEL|ARANAN)\b.*ŞART/i.test(s)||(S[q].t[0][0]<xS-5&&S[q].t[0][1].length>45))){son=q;break}}
    const G=S.slice(hi+1,son).filter(l=>l.y<hy-4),an=[];
    G.forEach((l,q)=>{const t=l.t.find(t=>t[0]>xC-5&&/^(KPSS\s?)?\(?P\s?-?\d{1,3}\)?/.test(t[1]));if(t&&!an.some(a=>Math.abs(G[a.q].y-l.y)<9))an.push({q,tur:t[1].match(/P\s?-?(\d{1,3})/)[1],x:t[0]})});
    const nit=l=>l.t.filter(t=>t[0]>xA+8&&t[0]<xC-6&&!/^\/?\s*(kadın|erkek)\s*(\/\s*(kadın|erkek)?)?$/.test(kc(t[1]))&&!/^\d{1,3}$/.test(t[1]));
    const sinir=[0];for(let k=0;k<an.length-1;k++){let c=null;for(let q=an[k].q+1;q<=an[k+1].q;q++){const n=nit(G[q]);if(n.length&&BASLA.test(kc(n.map(t=>t[1]).join(" ")))){c=q;break}}if(c==null){const y=(G[an[k].q].y+G[an[k+1].q].y)/2;c=G.findIndex(l=>l.y<y)}sinir.push(c)}sinir.push(G.length);
    an.forEach((a,k)=>{const B=G.slice(sinir[k],sinir[k+1]),y=G[a.q].y,yakin=B.filter(l=>Math.abs(l.y-y)<28);
      const unvan=B.flatMap(l=>l.t.filter(t=>t[0]>=xU-14&&t[0]<xS-6)).map(t=>t[1]).join(" ").replace(/^\d+\s*/,"").replace(/\s+/g," ").trim();
      const metin=B.map(l=>nit(l).map(t=>t[1]).join(" ")).filter(Boolean).join(" ").replace(/\s+/g," ");
      const say=yakin.flatMap(l=>l.t.filter(t=>t[0]>xS-5&&t[0]<=xA+22&&/^\d{1,3}$/.test(t[1]))).sort((p,q)=>q[0]-p[0])[0];
      const sag=yakin.flatMap(l=>l.t.filter(t=>t[0]>xC-22)).map(t=>t[1]).join(" "),cs=kc(sag),c=/kadın/.test(cs)&&/erkek/.test(cs)?"":/kadın/.test(cs)?"Kadın":/erkek/.test(cs)?"Erkek":"";
      const p=sag.replace(/P\s?-?\d{1,3}/g," ").match(/\b([4-9]\d)([.,]\d+)?\b/);
      if(!metin||!/mezun|bitir/.test(kc(metin)))return;
      alt.push({ilanBaslik:(unvan||meta.is)+(c?" ("+c+")":""),unvan:"",ilanMetni:["ÖZEL ŞARTLAR",...metin.split(/\s[-–•](?=\s?[A-ZÇĞİÖŞÜ])/).map(x=>x.replace(/^[-–•]\s*/,"").trim()),...(p?["KPSS P"+a.tur+" puan türünden en az "+p[1]+" puan almak"]:["KPSS P"+a.tur]),...ek].join("\n"),kontenjanList:[{il:il||"?",kontenjan:say?+say[1]:0}]})})}
  return{il,sinav,alt,uzunluk:T.length,ek}}
