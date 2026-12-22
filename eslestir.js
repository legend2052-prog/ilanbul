// İlan metninden şartları okur ve kişiyle eşleştirir. Sayfa ve günlük bildirim aynı dosyayı kullanır.
const ILLER="Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kırıkkale,Kırklareli,Kırşehir,Kilis,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak".split(",");
const kc=s=>(s||"").toLocaleLowerCase("tr").replace(/[’‘`´]/g,"'").replace(/â/g,"a").replace(/î/g,"i").replace(/û/g,"u");
const temiz=s=>(s||"").replace(/&#91;/g,"(").replace(/&#93;/g,")").replace(/\[\/?[a-z*]+(=[^\]]*)?\]/gi,"").replace(/[ \t\u00a0]+/g," ").replace(/\s*\n\s*/g,"\n").trim();
const SAYI={bir:1,iki:2,"üç":3,"dört":4,"beş":5,"altı":6};
// Bir kadronun metninden şartları çıkarır. r.al: her şartın ilandaki cümlesi, r.not: okunamayanlar
function ayikla(a,i,tek){
 const T=temiz(a.ilanMetni),S=T.split("\n").filter(Boolean),k=S.map(kc),b=kc(a.ilanBaslik+" "+(a.unvan||"")),IT=temiz(i.ilanMetni),r={not:[],al:{}};
 let oz=0;k.forEach((x,q)=>{if(/özel şartlar/.test(x)&&x.length<60)oz=q});
 // önce özel şartlar bölümüne, yoksa metnin tamamına bakar
 const bul=f=>{let n=k.findIndex((x,q)=>q>=oz&&f(x));if(n<0)n=k.findIndex(f);return n<0?null:n},al=(ad,n)=>{r.al[ad]=S[n].slice(0,260)};
 let n,m;
 n=bul(x=>/(?:kpss\s?|\(|\b)p\s?(\d{1,3})\b.{0,90}?(?:en az|asgari)\s*(\d{2})/.test(x));
 if(n!=null){m=k[n].match(/(?:kpss\s?|\(|\b)p\s?(\d{1,3})\b.{0,90}?(?:en az|asgari)\s*(\d{2})/);r.tur="P"+m[1];r.p=+m[2];al("puan",n)}
 else if(m=(T.match(/KPSS\s*\(?\s*P\s?(94|93|3)\b/i)||tek&&IT.match(/KPSS\s*\(?\s*P\s?(94|93)\b/i))){const hep=new Set([...(T+IT).matchAll(/KPSS\s*\(?\s*P\s?(94|93|3)\b/gi)].map(q=>q[1]));if(hep.size==1)r.tur="P"+m[1]}
 // "KPSSP48 puan türünden 80 (seksen) ve üzerinde", "80 puandan az olmamak", "Tablo 2'de belirtilen puan türlerinden en az 80"
 if(!r.p){const PS=x=>{const y=kc(x);if(!/kpss|kamu personel(i)? seçme|puan tür/.test(y)||/yds|yökdil|e-yds/.test(y)&&!/kpss/.test(y))return null;const q=y.match(/(?:en az|asgari)\s*(\d{2})(?![\d.\/])\s*(?:\([^)]*\)\s*)?(?:tam\s*)?(?:ve üzeri\S*\s*)?(?:kpss\s*)?puan/)||y.match(/(?<![\d.\/])(\d{2})\s*(?:\([^)]*\)\s*)?(?:puan\s*)?ve (?:üzeri|daha yüksek|yukarı)/)||y.match(/(?<![\d.\/])(\d{2})\s*(?:\([^)]*\)\s*)?puandan az olmamak/);return q&&+q[1]>=40?{p:+q[1],t:[...new Set([...x.matchAll(/P\s?(\d{1,3})(?!\d)/g)].map(z=>"P"+z[1]))],s:x}:null};
  let z=null;for(const x of S)if(z=PS(x))break;
  if(!z){const g=IT.split("\n").map(PS).filter(Boolean);if(g.length&&(tek||new Set(g.map(q=>q.p)).size==1))z=g[0]}
  if(z&&(!r.tur||!z.t.length||z.t.includes(r.tur))){r.p=z.p;r.al.puan=z.s.slice(0,300);if(!r.tur){r.tur=z.t.length==1?z.t[0]:"A";r.turler=z.t}}}
 r.o=r.tur=="P94"?2:r.tur=="P93"?3:r.tur?4:null;
 n=bul(x=>/mezun/.test(x)&&!/mezuniyet (tarihi|notu)|mezuniyeti bulunma|öğrencisi|mezun olan adaylar başvuru yapamaz/.test(x));
 if(n!=null){const x=k[n];al("mezuniyet",n);
  if(r.o==null)r.o=/ön\s?lisans/.test(x)?3:/lise|orta\s?öğretim/.test(x)?2:/lisans|fakülte|yükseköğretim|bölüm|yıllık/.test(x)?4:/ilkokul|ortaokul|ilköğretim/.test(x)?0:null;
  if(!r.tur&&/en az (lise|ilkokul|ortaokul|ilköğretim)/.test(x))r.enaz=1;
  r.herhangi=/herhangi bir(?![a-zçğıöşü])|eğitim veren bölümleri ile|(lise|orta\s?öğretim)\s*(\(lise ve dengi\)|ve dengi( okul)?)\)?\s*(kurumlarından |okul )?mezun|orta\s?öğretim (kurumlarından )?\(lise ve dengi\)/.test(x)&&!/dallar(ı|ından)|alanının/.test(x)||/herhangi bir alanından/.test(x)}
 else{ // kadro metninde yoksa ilanın genelindeki ortak mezuniyet şartına bakar
  const G=IT.split("\n").filter(x=>{const y=kc(x);return/mezun olma|bitirmiş olma|eğitimi veren|lisansüstü (öğrenim|eğitim)/.test(y)&&!/denkliği ilgili|mezuniyet belge|mezun olup denklik|transkript/.test(y)}),d=new Set(G.map(x=>{const y=kc(x);return/ön\s?lisans/.test(y)?3:/lise|orta\s?öğretim/.test(y)?2:/lisans|fakülte|dört yıllık/.test(y)?4:9}));d.delete(9);
  if(d.size==1&&(r.o==null||d.has(r.o))){r.o=[...d][0];r.al.mezuniyet=G.map(x=>x.slice(0,600)).join(" / ");r.herhangi=G.some(x=>/herhangi bir (alan|lisans|ön\s?lisans|orta\s?öğretim)/.test(kc(x)))}
  else r.okunamadi=1}
 if(r.o==null)r.okunamadi=1;
{const ad=a.ilanBaslik,bl=/fakülte|mühendisli[ğk]i|iktisat|işletme|hukuk|istatistik|planlama|bölümü|mezunu/.test(kc(ad)),me=kc(r.al.mezuniyet||""),tablo=/tablo/.test(me),A=i.ilanBaslik!=ad;
  if(r.o==4&&bl&&A&&(tablo||r.okunamadi||/fakülte/.test(kc(ad))||!r.al.mezuniyet)&&!/mühendislik\)$/.test(kc(ad))){r.al.mezuniyet=ad;r.herhangi=false;r.okunamadi=0}
  else if(r.o==4&&tablo&&!r.herhangi){r.okunamadi=1;r.not.push("Kabul edilen bölümler ilanın ekindeki tabloda, program okuyamadı.")}}
 r.kpssYok=!r.tur&&!/kpss|kamu personel(i)? seçme/i.test(T+IT);
 if(!r.p&&!r.kpssYok)r.not.push(r.tur?"KPSS "+r.tur+" sırası var ama taban puan yazmıyor.":/taban puan|70\s*\(?\S*\)? puan.{0,80}hesap|%\s?70|yüzde yetmiş|puanı? olmayan|ibraz etmeyen/.test(kc(T+IT))?"KPSS puanı sıralamada kullanılıyor, taban puan yazmıyor.":"KPSS şartı metinden okunamadı.");
 const yasBul=(kk,SS)=>{for(let q=0;q<kk.length;q++){const x=kk[q];let t=x.match(/(\d{2})[./](\d{2})[./](\d{4})\s*(?:tarihi(?:nden)?)?\s*(?:ve|veya)?\s*(?:daha\s*)?sonra/);if(t&&/doğ/.test(x))return{dt:t[3]+"-"+t[2]+"-"+t[1],s:SS[q]};
  t=x.match(/(\d{2})\s*(?:\([^)]*\))?\s*yaş(?:ını|ından)\s*(doldurmamış|tamamlamamış|bitirmemiş|gün almamış)/);if(t)return{y:+t[1]-(t[2]=="gün almamış"?1:0),gun:t[2]=="gün almamış",ref:/sınavın? (yapıl|yapıldığı|tarihi)|sınav tarihi/.test(x)&&!/ocak ayının/.test(x)?"sinav":/ilk başvuru|başvurunun ilk/.test(x)?"bas":/ocak ayının/.test(x)?"ocak":"bit",s:SS[q]}}};
 r.yas=yasBul(k,S);if(r.yas)r.al["yaş"]=r.yas.s.slice(0,260);
 else{const G=IT.split("\n").filter(Boolean);r.yasGenel=yasBul(G.map(kc),G)}
 const cb=/kadın\s*[\/-]\s*erkek|erkek\s*[\/-]\s*kadın/.test(b);n=bul(x=>/cinsiyet(i)?\s*:?\s*(kadın|erkek)(?!\s*[\/-])|^[\W\d]*(kadın|erkek) olmak/.test(x));
 if(n!=null){r.c=/(cinsiyet(i)?\s*:?\s*|^[\W\d]*)kadın/.test(k[n])?"K":"E";al("cinsiyet",n)}else if(!cb){if(/kadın/.test(b))r.c="K";else if(/erkek/.test(b))r.c="E"}
 n=bul(x=>/1\d{2}\s*cm|1[.,]\d{2}\s*(m\b|metre)|1\d{2}\s*santim/.test(x)&&/boy|kısa/.test(x));
 if(n!=null){const x=k[n];m=x.match(/(1\d{2})\s*cm\S*\s*(?:den|dan)?\s*(?:kısa|az)/)||x.match(/en az\s*(1\d{2})/)||x.match(/(1\d{2})\s*(?:cm|santim)/);const e2=x.match(/erkek\S*[^\d]{0,30}1[.,]?(\d{2}).{0,60}kadın\S*[^\d]{0,30}1[.,]?(\d{2})/),e3=x.match(/kadın\S*[^\d]{0,30}1[.,]?(\d{2}).{0,60}erkek\S*[^\d]{0,30}1[.,]?(\d{2})/);if(e2)r.h={E:100+ +e2[1],K:100+ +e2[2]};else if(e3)r.h={E:100+ +e3[2],K:100+ +e3[1]};else if(m)r.h=+m[1];else if(m=x.match(/1[.,](\d{2})/))r.h=100+ +m[1];al("boy",n)}
 n=bul(x=>/kilo|10 kg/.test(x)&&/boy/.test(x));if(n!=null){r.kilo=S[n].slice(0,260);r.kilo10=/1 (m\b|metre)|bir metre/.test(k[n])&&/\b10\b/.test(k[n])}
 n=bul(x=>/sürücü belge|ehliyet/.test(x));if(n!=null){const x=S[n];r.ehl=[...new Set([...x.matchAll(/(?:^|[\s(“"'/,-])(A1|A2|A|B1|BE|B|C1|CE|C|D1|DE|D|E|F|G)(?=[\s)”"',/-])/g)].map(q=>q[1]))];r.ehlHep=/ ve [A-G]\b/.test(x)&&!/veya/i.test(x);al("ehliyet",n);if(!r.ehl.length){r.ehl=null;if(/sürücü belgesine sahip|ehliyet(ine|i olmak|e sahip)/.test(k[n]))r.not.push("Ehliyet isteniyor, sınıfı okunamadı.");else delete r.al.ehliyet}if(/(\d|bir|iki|üç|beş)\s*(\([^)]*\)\s*)?yıllık/i.test(x))r.not.push("Ehliyetin süresi de şart.")}
 n=bul(x=>/güvenlik/.test(x)&&/kimlik kart|görevlisi kart/.test(x));if(n!=null){r.g=/silahlı/.test(k[n])&&!/silahsız/.test(k[n])?2:1;al("güvenlik kartı",n)}
 n=bul(x=>/(tecrübe|deneyim|çalıştığını|çalışmış)/.test(x)&&/(\d+|bir|iki|üç|dört|beş|altı)\s*(\([^)]*\)\s*)?yıl/.test(x)&&!/üç yıllık görev yapmış/.test(x));if(n!=null){m=k[n].match(/en az\s*(?:fiilen\s*)?(\d+|bir|iki|üç|dört|beş|altı)\s*(?:\([^)]*\)\s*)?yıl/);r.d=m?(+m[1]||SAYI[m[1]]):1;al("deneyim",n)}
 r.belge=S.filter((x,q)=>q>=oz&&/belge|sertifika|ruhsat/.test(k[q])&&/sahip ol/.test(k[q])&&!/sürücü belge|kimlik kart|görevlisi kart|askerlik|yds|yabancı dil|belgeleyemeyen|rapor|ibraz|mezuniyet belgesine/.test(k[q])).map(x=>x.slice(0,200));
 n=bul(x=>/\b(e-)?(yds|yökdil|toefl|kpds)\b/.test(x));r.dil=n!=null;if(r.dil)al("yabancı dil",n);
 n=bul(x=>/ikamet/.test(x)&&/(ilinde|ilçesinde|sınırları|ikamet ediyor|ikamet etmek)/.test(x));if(n!=null)r.ikamet=S[n].slice(0,260);
 r.v=/vardiya|nöbet usul/.test(kc(T));r.ogrenci=/örgün[^\n]{0,60}(öğrenci|kayd)|aktif öğrenci/.test(kc(T+IT));
 r.yer=(a.kontenjanList||[]).map(q=>{const u=kc(q.il),il=ILLER.find(z=>u.startsWith(kc(z)));return{il:il||(/türkiye geneli/.test(u)?"*":/merkez|genel müdürlük/.test(u)?"Ankara":"?"),ad:q.il,n:q.kontenjan}});
 return r}

const yas=(d,t)=>{const a=d.split("-").map(Number),b=t.slice(0,10).split("-").map(Number);return b[0]-a[0]-(b[1]<a[1]||b[1]==a[1]&&b[2]<a[2]?1:0)};
const D_B=["B","C","D","E","C1","D1","BE","CE","DE"];
const ehlVar=(p,e)=>p.ehl.includes(e)||e=="B"&&p.ehl.some(x=>D_B.includes(x));
// Bölüm adı aranan listede tek başına geçiyor mu? 2 evet, 1 benzer ad var, 0 yok
const IIBF=/^(iktisat|işletme|maliye|ekonomi|kamu yönetimi|siyaset bilimi( ve kamu yönetimi)?|uluslararası ilişkiler|çalışma ekonomisi( ve endüstri ilişkileri)?|ekonometri|uluslararası ticaret.*)$/;
function bolum(metin,b){const m=kc(metin).replace(/\s+/g," ");b=kc(b).trim().replace(/\s+/g," ").replace(/mühendisi$/,"mühendisliği").replace(/^mimar$/,"mimarlık").replace(/^avukat$/,"hukuk");if(b.length<3)return 0;
 const E=b.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),on="(?:^|[,;:()/\"'•.-]|(?<!\\p{L})(?:ve|veya|ya da|ile|ilgili|buna|üniversitelerin(?:in)?|düzeyinde|fakültelerin(?:in)?|fakültesi(?:nin)?|lisans|ön ?lisans|yüksekokulların(?:ın)?|kurumların(?:ın)?|kurumlarından|okulların(?:ın)?|liselerin(?:in)?|veren|yıllık|eğitim))\\s*",son="(?=\\s*(?:$|[,;:)/.\"•-]|(?:ve|veya|ya da|bölüm\\p{L}*|program\\p{L}*|fakülte\\p{L}*|lisans\\p{L}*|ön ?lisans\\p{L}*|alan\\p{L}*|dal\\p{L}*|mezun\\p{L}*|anabilim)(?!\\p{L})))";
 if(new RegExp(on+E+son,"u").test(m))return 2;
 if(IIBF.test(b)&&/iktisadi ve idari bilimler|siyasal bilgiler/.test(m))return 3;
 return new RegExp("(?<!\\p{L})"+E+"(?!\\p{L}| mühendisli)","u").test(m)?1:0}
// 1 uygun, 2 belgesi eksik, 3 kontrol, 4 uygun değil, 5 mezuniyet şartı okunamadı
function esle(r,i,p){const red=[],eks=[],not=[...r.not];
 const yer=r.yer.filter(y=>y.il=="*"||y.il=="?"||p.iller.includes(y.il));
 if(r.ikil&&p.ikamet){const v=yer.filter(y=>y.il==p.ikamet);if(!r.yer.some(y=>y.il==p.ikamet))red.push("İkamet ettiği ilde ("+p.ikamet+") bu kadro yok, ilde ikamet şart");else if(!v.length)red.push("Yalnızca oturduğu ilden ("+p.ikamet+") başvurabilir, o il seçili değil");yer.splice(0,yer.length,...v)}
 else if(r.yer.length&&!yer.length)red.push("Seçilen illerde değil");
 if(r.ikil&&!p.ikamet)not.push("Yalnızca oturduğun ilden başvurabilirsin, ikamet ilini seç.");
 if(r.yer.some(y=>y.il=="*")&&!r.elle)not.push("Görev ili ilanda tek tek yazmıyor.");
 if(r.os){if(!r.os.includes(p.ogr))red.push("Lise veya ön lisans mezunu isteniyor")}
 else if(r.o!=null&&(r.enaz?p.ogr<r.o:p.ogr!=r.o))red.push(["İlkokul","Ortaokul","Lise","Ön lisans","Lisans"][r.o]+" mezunu isteniyor");
 else if(r.al.mezuniyet&&!r.herhangi){const m=kc(r.al.mezuniyet),b=kc(p.bol).trim();if(!b)red.push("Belli bölüm istiyor: "+r.al.mezuniyet.slice(0,260));else{const q=bolum(m,b);if(!q)red.push("Bölüm tutmuyor: "+r.al.mezuniyet.slice(0,260));else if(q==3)not.push("Fakülte adıyla arıyor, diplomandaki fakülte bunlardan biri olmalı: "+r.al.mezuniyet.slice(0,220));else if(q==1)not.push("Bölüm adı benziyor, birebir aynı mı bak: "+r.al.mezuniyet.slice(0,260))}}
 const AG=r.tur&&!["P3","P93","P94"].includes(r.tur);
 if(r.p&&!AG){if(p.puan==null)red.push("KPSS puanı gerekiyor");else if(p.ogr==r.o&&p.puan<r.p)red.push("En az "+r.p+" puan ("+r.tur+")")}
 if(r.tur&&!r.p&&p.puan==null)not.push("KPSS "+r.tur+" puanı gerekiyor.");
 if(AG)not.push("A grubu KPSS puanı gerekiyor: "+((r.turler||[]).join(", ")||(r.tur=="A"?"türü ilandaki tabloda":r.tur))+(r.p?", en az "+r.p:"")+". Formdaki puan bunun için kullanılmaz.");
 const ys=y=>{if(y.dt)return p.dogum>=y.dt;const t=y.ref=="sinav"?i.sinavTarih||i.bitTarih:y.ref=="bas"?i.basTarih:y.ref=="ocak"?i.bitTarih.slice(0,4)+"-01-01":i.bitTarih,a=yas(p.dogum,t);return a<y.y||y.gun&&a==y.y&&p.dogum.slice(5)==t.slice(5,10)};
 if(r.yas||r.yasGenel){if(!p.dogum)not.push("Yaş şartı var, doğum tarihi girilmedi.");else if(r.yas&&!ys(r.yas))red.push("Yaş: "+r.yas.s.slice(0,160));else if(!r.yas&&!ys(r.yasGenel))not.push("İlanın genelinde yaş şartı geçiyor: "+r.yasGenel.s.slice(0,200))}
 if(r.c){if(!p.cins)not.push((r.c=="K"?"Kadın":"Erkek")+" aday aranıyor, cinsiyet seçilmedi.");else if(p.cins!=r.c)red.push(r.c=="K"?"Kadın aday aranıyor":"Erkek aday aranıyor")}
 if(r.h){const h=r.h.E?r.h[r.c||p.cins]:r.h,yz=r.h.E&&!h?"erkek "+r.h.E+", kadın "+r.h.K:h;if(!p.boy||!h)not.push("Boy şartı var ("+yz+" cm), "+(p.boy?"cinsiyet seçilmedi.":"boy girilmedi."));else if(p.boy<h)red.push("En az "+h+" cm boy")}
 if(r.kilo10&&p.boy&&p.kilo){if(Math.abs(p.kilo-(p.boy-100))>10)red.push("Kilo "+(p.boy-110)+" ile "+(p.boy-90)+" arasında olmalı")}
 else if(r.kilo)not.push("Boy-kilo şartı: "+r.kilo);
 if(r.ehl){const v=r.ehl.filter(e=>ehlVar(p,e));if(r.ehlHep?v.length<r.ehl.length:!v.length)eks.push("Ehliyet: "+r.ehl.join(r.ehlHep?" ve ":" veya ")+" sınıfı")}
 if(r.g&&p.kart<r.g)eks.push(r.g==2?"Silahlı özel güvenlik kartı":"Özel güvenlik kartı");
 if(r.d){if((p.den||0)<r.d)red.push("En az "+r.d+" yıl ilgili deneyim");else not.push(r.d+" yıllık deneyim bu işte olmalı: "+r.al.deneyim.slice(0,140))}
 for(const b of r.belge)eks.push("Belge: "+b);
 if(r.dil)not.push("Yabancı dil şartı var: "+(r.al["yabancı dil"]||"").slice(0,180));
 if(r.ikamet)not.push("İkamet: "+r.ikamet);
 if(r.v&&!p.vard)red.push("Vardiyalı çalışma var");
 if(r.ogrenci&&p.ogrenci)red.push("Örgün öğretim öğrencisi olmamak şart");
 return{s:red.length?4:r.okunamadi?5:eks.length?2:not.length?3:1,red,eks,not,yer}}

// Kadro listesi Kariyer Kapısı'nda olmayan ilanlar: şartları haber kaynaklarından elle tamamlandı
const SAGLIK="Adana,21,0,18;Adıyaman,8,12,77;Afyonkarahisar,12,0,22;Ağrı,0,0,20;Amasya,0,0,12;Ankara,0,0,23;Antalya,29,23,251;Aydın,12,0,65;Balıkesir,0,0,85;Bartın,12,8,67;Bayburt,8,8,27;Bingöl,32,53,238;Burdur,0,0,11;Bursa,26,42,222;Çanakkale,0,0,18;Çorum,0,0,38;Diyarbakır,16,9,57;Düzce,0,7,56;Edirne,0,0,33;Gaziantep,7,11,0;Giresun,0,0,11;Hakkari,0,0,37;Hatay,0,9,23;İstanbul,65,42,1351;İzmir,34,8,54;Kahramanmaraş,17,32,113;Karaman,17,15,151;Kastamonu,0,0,35;Kırıkkale,0,0,18;Kırklareli,0,0,23;Kırşehir,31,25,143;Kocaeli,0,12,84;Konya,16,0,87;Kütahya,12,10,46;Malatya,0,0,36;Manisa,35,12,85;Mardin,0,0,37;Mersin,11,9,15;Muğla,12,0,65;Muş,9,12,63;Nevşehir,0,0,20;Niğde,0,0,34;Ordu,16,0,82;Osmaniye,8,12,111;Rize,87,167,762;Sakarya,95,112,897;Samsun,23,32,224;Siirt,27,29,227;Sivas,0,0,39;Şanlıurfa,37,28,233;Şırnak,12,12,85;Tekirdağ,12,12,113;Trabzon,77,102,523;Uşak,0,0,24;Yozgat,11,0,0;Zonguldak,9,9,18".split(";").map(x=>x.split(","));
const sagYer=n=>SAGLIK.filter(x=>+x[n]).map(x=>({il:x[0],ad:x[0],n:+x[n]}));
const elK=(ad,r)=>({a:{ilanBaslik:ad},r:{not:[],belge:[],al:{},yer:[],kpssYok:1,herhangi:true,elle:1,...r}}),yr=(il,n)=>[{il,ad:il=="*"?"Türkiye geneli":il,n}],YAS=(dt,s)=>({dt,s});
const ISK="https://esube.iskur.gov.tr",S40=YAS("1986-12-22","22.12.1986 ve sonrası doğumlu olmak"),T31=YAS("1996-12-18","İlan tarihinde 31 yaşından gün almamış olmak"),TN=["Kabul edilen meslek lisesi / meslek yüksekokulu bölümünü ilandan kontrol et.","İkamet şartı var, 20 kadar ilde alım yapılıyor."],K36={y:35,gun:true,ref:"bit",s:"36 yaşından gün almamış olmak"};
const EL={
"e4593a8e-7d37-47f6-b284-f40018c9b3b9":[
 elK("Temizlik görevlisi",{o:0,enaz:1,ikil:1,yas:S40,yer:sagYer(3),url:ISK,bilgi:"KPSS yok, noter kurası. Tek işyeri ve tek meslek seçilebiliyor."}),
 elK("Güvenlik görevlisi (silahsız)",{o:1,enaz:1,ikil:1,yas:S40,g:1,yer:sagYer(2),url:ISK,bilgi:"KPSS yok, noter kurası. Tek işyeri ve tek meslek seçilebiliyor."}),
 elK("Klinik destek elemanı",{o:2,ikil:1,yas:S40,herhangi:false,al:{mezuniyet:"Lisenin hemşire yardımcılığı, ebe yardımcılığı veya sağlık bakım teknisyenliği dalından mezun olmak"},yer:sagYer(1),url:ISK,bilgi:"KPSS yok, noter kurası."})],
"8ca8433e-0245-4e67-b8e2-391d25512311":[elK("Tren teşkil işçisi",{os:[2,3],c:"E",yas:T31,yer:yr("*",57),url:ISK,not:TN,bilgi:"KPSS yok, noter kurası."}),elK("İstasyon operasyon işçisi",{os:[2,3],c:"E",yas:T31,yer:yr("İstanbul",20),url:ISK,not:TN,bilgi:"KPSS yok, noter kurası."})],
"bb122087-4ebe-45f8-81b7-81511740466f":[
 elK("Tahlisiyeci",{o:3,tur:"P93",yas:K36,d:1,al:{deneyim:"En az bir yıllık deniz hizmeti"},belge:["Gemici veya yağcı yeterlilik belgesi"],yer:yr("İstanbul",8),url:ISK}),
 elK("Tahlisiyeci-şoför",{o:3,tur:"P93",yas:K36,ehl:["CE"],belge:["Gemici veya yağcı yeterlilik belgesi"],yer:yr("İstanbul",2),url:ISK}),
 elK("Mühendis",{o:4,tur:"P3",yas:K36,herhangi:false,al:{mezuniyet:"Gemi mühendisliği, Gemi ve Deniz Teknolojisi Mühendisliği gibi ilanda sayılan bölümlerden mezun olmak"},yer:yr("?",1),url:ISK}),
 elK("Deniz trafik operatörü",{o:4,tur:"P3",herhangi:false,al:{mezuniyet:"Denizcilik alanında lisans mezunu olmak"},belge:["Uzakyol kaptanı yeterlilik belgesi"],yer:yr("?",1),url:ISK})],
"92135805-df9f-4c53-b2c8-4ef7f03e7595":[elK("Sözleşmeli er",{o:1,enaz:1,c:"E",yas:YAS("2001-01-02","Askerliğini yapanlarda 1 Ocak 2001'den sonra doğmuş olmak"),yer:yr("*",0),url:"https://personeltemin.msb.gov.tr",not:["Bazı kaynaklara göre ön başvuru 28 Aralık'ta bitiyor.","Askerlik, boy-kilo ve sağlık şartlarını kılavuzdan oku."]})],
"fd2c023e-494f-4d6f-a5f5-d1248ec0f650":[elK("Uzman erbaş",{o:1,enaz:1,c:"E",yas:YAS("1999-01-01","1 Ocak 1999 ve sonrası doğmuş olmak"),yer:yr("*",0),url:"https://personeltemin.msb.gov.tr",not:["Bazı kaynaklara göre ön başvuru 28 Aralık'ta bitiyor.","Askerlik, boy-kilo, sağlık ve sınıfa göre mezuniyet şartını kılavuzdan oku."]})],
"e6e1b388-fcb5-4bfc-9adf-412e0da757d3":[elK("Pilot sınıfı muvazzaf subay adayı",{o:4,yer:yr("*",0),url:"https://personeltemin.msb.gov.tr",not:["Yaş, bölüm, boy ve sağlık şartlarını kılavuzdan oku."]})],
"1db8aa27-5562-4aba-9392-d02382e84c8f":[elK("Müfettiş yardımcısı",{o:4,yer:yr("*",3),not:["Yaş, bölüm ve KPSS şartını ilandan oku."]})]};
const osymMi=v=>/ösym|merkezi yerleştirme/.test(kc(v.c+" "+v.i.ilanBaslik));
const sadeAd=s=>kc(s).replace(/t\.?c\.?|genel müdürlüğü|rektörlüğü|başkanlığı|bakanlığı|\(.*?\)|[^a-zçğıöşü0-9]/g,"");
// Kariyer Kapısı ve Kamu İlan Portalı listelerini birleştirir. Aynı kurumun aynı gün biten ilanı bir kez alınır.
function birlestir(A,B){const var_=new Set(A.filter(v=>v.i).map(v=>sadeAd(v.i.kurumAdi)+v.i.bitTarih.slice(0,10)));return[...A,...(B||[]).filter(v=>!var_.has(sadeAd(v.i.kurumAdi)+v.i.bitTarih.slice(0,10)))]}
function kadrolar(V,bug){return V.filter(v=>v.i&&v.i.bitTarih>bug).flatMap(v=>(v.a||[]).length?v.a.map((a,n)=>({v,a,n,r:ayikla(a,v.i,v.a.length==1)})):osymMi(v)?[]:EL[v.g]?EL[v.g].map((x,n)=>({v,n,...x})):[{v,n:0,...elK(v.i.ilanBaslik,{okunamadi:1,not:[v.kamu?"İlan taranmış belge ya da alışılmadık düzende, program okuyamadı.":"Kadro ve şartlar ilan sayfasında yok."]})}])}
