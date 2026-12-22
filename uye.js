// Üyelik: e-postaya gelen kodla giriş, bilgileri kaydetme, bildirim aç/kapat, hesabı silme.
(()=>{const A=window.AYAR||{};if(!A.url||!A.anahtar)return;
const kutu=document.getElementById("uye"),AD="ilanbul-uye";let O=null,eposta="",mesaj="",bild=true,mesgul=false;
try{O=JSON.parse(localStorage.getItem(AD))}catch{}
const sakla=o=>{O=o;try{o?localStorage.setItem(AD,JSON.stringify(o)):localStorage.removeItem(AD)}catch{}};
const HATA={over_email_send_rate_limit:"Çok sık kod istendi, biraz sonra dene.",otp_expired:"Kod yanlış ya da süresi dolmuş.",validation_failed:"E-posta adresini kontrol et."};
async function istek(yol,o={},giris=true){if(giris&&O&&O.bitis<Date.now()+6e4)await yenile();
 const r=await fetch(A.url+yol,{method:o.m||"GET",headers:{apikey:A.anahtar,"Content-Type":"application/json",...(giris&&O?{Authorization:"Bearer "+O.jeton}:{}),...(o.h||{})},body:o.b?JSON.stringify(o.b):undefined});
 const t=await r.text(),j=t?JSON.parse(t):null;if(!r.ok)throw Object.assign(new Error(HATA[j&&(j.error_code||j.code)]||"İşlem tamamlanamadı, biraz sonra dene."),{kod:r.status});return j}
const oturum=j=>sakla({jeton:j.access_token,yenile:j.refresh_token,bitis:Date.now()+j.expires_in*1000,id:j.user.id,eposta:j.user.email});
async function yenile(){try{oturum(await istek("/auth/v1/token?grant_type=refresh_token",{m:"POST",b:{refresh_token:O.yenile}},false))}catch(e){if(e.kod>=400&&e.kod<500){sakla(null);throw new Error("Oturumun süresi doldu, yeniden giriş yap.")}throw e}}
const kaydet=()=>istek("/rest/v1/profiller?on_conflict=id",{m:"POST",h:{Prefer:"resolution=merge-duplicates"},b:{id:O.id,bilgi:window.UYE.al(),bildirim:bild}});
async function yukle(){const j=await istek("/rest/v1/profiller?select=bilgi,bildirim&id=eq."+O.id);if(j[0]){bild=j[0].bildirim;window.UYE.koy(j[0].bilgi)}else return false;return true}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
function ciz(adim){kutu.hidden=false;document.getElementById("gizli").innerHTML=O?'Bilgilerin yalnızca "Bilgilerimi kaydet" dediğinde hesabına yazılır.':"Üye olmazsan girdiğin bilgiler yalnızca bu tarayıcıda kalır.";
 const m=mesaj?`<p role="status" style="margin-block:8px"><b>${esc(mesaj)}</b></p>`:"";
 kutu.innerHTML='<h2 style="border-top:4px solid var(--ink);padding-top:10px">'+(O?"Üyeliğin":"Yeni ilan çıkınca haber ver")+"</h2>"+(O?
 `<p class="mut">${esc(O.eposta)}</p>${m}<label class="ck"><input type="checkbox" data-u="bild" ${bild?"checked":""}>Uyan yeni ilan çıkınca e-posta gönder</label><div class="br"><button type="button" data-u="kaydet">Bilgilerimi kaydet</button><button type="button" data-u="cik">Çıkış yap</button><button type="button" data-u="sil">Hesabımı sil</button></div>`
 :adim=="kod"?`<p class="mut">${esc(eposta)} adresine kod gönderildi.</p>${m}<label>E-postadaki kod<input data-u="kod" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label><div class="br" style="margin-top:8px"><button type="button" data-u="gir">Giriş yap</button><button type="button" data-u="geri">Adresi değiştir</button></div>`
 :`<p class="mut">E-postanla üye ol, formdaki bilgilerine uyan yeni ilanlar sana gelsin. Şifre yok, kodla girilir.</p>${m}<label>E-posta<input type="email" data-u="eposta" autocomplete="email" value="${esc(eposta)}"></label><label class="ck"><input type="checkbox" data-u="onay"><span style="font-weight:400"><a href="gizlilik.html" target="_blank">Aydınlatma metnini</a> okudum, bilgilerimin bu iş için saklanmasını kabul ediyorum.</span></label><button type="button" data-u="iste">Kod gönder</button>`)}
const el=u=>kutu.querySelector(`[data-u="${u}"]`);let silSor=false;
kutu.addEventListener("input",e=>e.stopPropagation());kutu.addEventListener("change",e=>{if(e.target.dataset.u=="bild")bild=e.target.checked});
kutu.addEventListener("keydown",e=>{if(e.key=="Enter"){e.preventDefault();const b=el(e.target.dataset.u=="kod"?"gir":"iste");b&&b.click()}});
kutu.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;e.stopPropagation();if(mesgul)return;const u=b.dataset.u;mesaj="";if(u!="sil")silSor=false;mesgul=true;b.disabled=true;let adim=u=="gir"||u=="iste"?"kod":"";
 try{if(u=="iste"){eposta=el("eposta").value.trim();adim="";if(!/^\S+@\S+\.\S+$/.test(eposta))throw new Error("E-posta adresini yaz.");if(!el("onay").checked)throw new Error("Devam etmek için aydınlatma metnini onayla.");await istek("/auth/v1/otp",{m:"POST",b:{email:eposta,create_user:true}},false);adim="kod"}
 if(u=="gir"){oturum(await istek("/auth/v1/verify",{m:"POST",b:{type:"email",email:eposta,token:el("kod").value.trim()}},false));if(await yukle())mesaj="Giriş yapıldı, kayıtlı bilgilerin yüklendi.";else mesaj='Giriş yapıldı. Formu doldurup "Bilgilerimi kaydet" düğmesine bas.'}
 if(u=="kaydet"){if(window.UYE.al().ogr==null)throw new Error("Önce mezuniyetini seç.");await kaydet();mesaj="Bilgilerin kaydedildi."}
 if(u=="cik"){try{await istek("/auth/v1/logout",{m:"POST"})}catch{}sakla(null)}
 if(u=="sil"){if(!silSor){silSor=true;mesaj='Hesabın ve bilgilerin kalıcı olarak silinir. Eminsen "Hesabımı sil" düğmesine bir kez daha bas.'}else{await istek("/rest/v1/rpc/hesabimi_sil",{m:"POST",b:{}});sakla(null);silSor=false;mesaj="Hesabın silindi."}}}
 catch(x){mesaj=x.message}mesgul=false;ciz(adim)});
ciz();if(O)yukle().then(()=>ciz()).catch(e=>{mesaj=e.message;ciz()})})();
