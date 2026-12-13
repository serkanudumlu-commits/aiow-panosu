const nf=new Intl.NumberFormat('tr-TR');
const short=v=>v>=1e9?(v/1e9).toFixed(1).replace('.',',')+' mlr TL':v>=1e6?(v/1e6).toFixed(1).replace('.',',')+' mn TL':nf.format(Math.round(v))+' TL';
const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function fail(m){document.querySelectorAll('[data-fill]').forEach(n=>n.textContent='—');const p=$('#err');if(p){p.hidden=false;p.textContent=m}}
fetch('data.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
 $('#veri').textContent=d.veri_tarihi;const vt=$('#vt');if(vt)vt.textContent=d.veri_tarihi;
 if(document.body.dataset.page==='tasfiye')tasfiye(d);else akis(d);
}).catch(e=>fail('Veri yüklenemedi ('+e.message+'). Sayfayı yenile.'));
function bulgular(){fetch('bulgular.json').then(r=>r.json()).then(b=>{const box=$('#bul');if(!box)return;box.replaceChildren();
 b.bulgular.forEach(x=>{const c=el('div','card');const h=el('b',null,x.baslik);const p=el('p',null,x.metin);p.style.margin='4px 0';const l=el('a',null,'Ayrıntı →');l.href=x.link;c.append(h,p,l);box.append(c)});
 const u=$('#sinir');if(u){u.replaceChildren();b.sinirlar.forEach(t=>u.append(el('li',null,t)))}}).catch(()=>{const box=$('#bul');if(box)box.textContent='Bulgular yüklenemedi.'})}
function bugun(){fetch('bugun.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(b=>{const k=$('#bg-k');k.replaceChildren();
 const T=b.tasfiye,A=b.aktif,pc=v=>(v>0?'+':'')+(v*100).toFixed(1).replace('.',',')+'%',card=(big,lab,sub)=>{const c=el('div','card');c.append(el('span','big',big),el('span','lab',lab));if(sub){const u=el('span','mut',sub);u.style.display='block';u.style.marginTop='6px';c.append(u)}k.append(c)};
 $('#bg-t').textContent=`${b.onceki} → ${b.tarih}`;
 card(String(T.yeni_sifir.length),'Yeni sıfıra düşen tasfiye fonu',T.yeni_sifir.length?T.yeni_sifir.map(x=>x.kod+' ('+x.sirket+')').join(', '):'Dünkü geçerli, bugün TEFAS\'ta sıfır olan fon yok.');
 card(String(T.nav_cokusu.length),'Tek günde fiyatı %50\'den fazla düşen',T.nav_cokusu.length?T.nav_cokusu.map(x=>x.kod+' '+pc(x.degisim)).join(', '):'En büyük fiyat hareketleri (büyüklüğü '+short(T.mikro_esik_tl)+' üstü fonlar): '+T.en_buyuk_fiyat_hareketi.slice(0,3).map(x=>x.kod+' '+pc(x.degisim)).join(', ')+(T.mikro_fon_sayisi?`. ${T.mikro_fon_sayisi} mikro fon (büyüklük < ${short(T.mikro_esik_tl)}) dışarıda; bunlarda fiyat yüzdesi gürültüdür.`:''));
 const dv=T.ortak_fonlar_buyukluk_tl-T.ortak_fonlar_onceki_buyukluk_tl;card((dv>0?'+':dv<0?'-':'')+short(Math.abs(dv)),'Tasfiye fonları toplam büyüklük değişimi',`İki gün de veri veren fonlar: ${short(T.ortak_fonlar_buyukluk_tl)}. Veri veren fon: ${T.onceki_veri_veren} → ${T.veri_veren}.`);
 card(short(A.giris[0].akis_tl),'Tasfiye dışı en büyük türetilmiş giriş',A.giris[0].kod+' · '+A.giris[0].unvan);
 card((A.cikis[0].akis_tl<0?'-':'')+short(Math.abs(A.cikis[0].akis_tl)),'Tasfiye dışı en büyük türetilmiş çıkış',A.cikis[0].kod+' · '+A.cikis[0].unvan);
 {const tb=$('#bg-g');tb.replaceChildren();(b.gecmis||[]).forEach(g=>{const tr=el('tr'),v=g.buyukluk_degisimi_tl;[g.tarih,nf.format(g.veri_veren),nf.format(g.yeni_sifir),nf.format(g.nav_cokusu),(v>0?'+':v<0?'-':'')+short(Math.abs(v))].forEach((t,i)=>tr.append(el('td',i?'n':null,t)));tb.append(tr)})}
 $('#bg-n').textContent='Gözlem ve türetilmiş değerlerdir; neden göstermez. Akış = pay farkı × fiyat, doğrulanmış nakit akışı değildir. '+nf.format(A.n)+' aktif fon değerlendirildi.'}).catch(()=>{const n=$('#bg-n');if(n)n.textContent='Günlük özet yüklenemedi.'})}
function olcek(d){const t=d.tasfiye,C=[['1 mn TL altı (mikro)',0,1e6],['1 mn – 1 mlr TL',1e6,1e9],['1 mlr TL ve üstü',1e9,1e18]],tb=$('#ol-b');tb.replaceChildren();let tot=0,live=0;
 t.forEach(r=>{tot+=r.buyukluk_tl||0;if(r.son_gecerli_tarih>=d.veri_tarihi)live+=r.buyukluk_tl||0});
 C.forEach(([n,a,b])=>{const s=t.filter(r=>(r.buyukluk_tl||0)>=a&&(r.buyukluk_tl||0)<b),l=s.filter(r=>r.son_gecerli_tarih>=d.veri_tarihi),sum=x=>x.reduce((q,r)=>q+(r.buyukluk_tl||0),0),tr=el('tr');
  [n,String(s.length),short(sum(s)),'%'+(tot?(sum(s)/tot*100).toFixed(1).replace('.',','):'0'),String(l.length),short(sum(l))].forEach((x,i)=>tr.append(el('td',i?'n':null,x)));tb.append(tr)});
 $('#ol-c').textContent=`Toplam son geçerli büyüklük ${short(tot)}; bunun yalnızca ${short(live)} (%${tot?Math.round(live/tot*100):0}) ${d.veri_tarihi} gününde hâlâ TEFAS'ta sıfır olmayan değer gösteren fonlarda. Gerisi, TEFAS'ta sıfıra düşmeden önceki son değerdir.`}
function tasfiye(d){bulgular();bugun();olcek(d);
 const t=d.tasfiye,buy=t.reduce((a,r)=>a+(r.buyukluk_tl||0),0),yat=t.reduce((a,r)=>a+(r.yatirimci||0),0),don=t.filter(r=>r.son_gun_sifir).length;
 const lv=t.filter(r=>r.son_gecerli_tarih>=d.veri_tarihi),liveb=lv.reduce((a,r)=>a+(r.buyukluk_tl||0),0);
 $('#cumle').textContent=`TEFAS'ta ${t.length} fon tasfiye listesinde. ${d.veri_tarihi} gününde ${lv.length} fon hâlâ veri veriyor ve büyüklükleri toplam ${short(liveb)}; sıfıra düşmeden önceki son değerlerin toplamı ${short(buy)}.`;
 $('#k1').textContent=nf.format(t.length);$('#k2').textContent=nf.format(yat);$('#k3').textContent=short(liveb);$('#k5').textContent=short(buy);$('#k4').textContent=nf.format(don);
 const m={};t.forEach(r=>m[r.sirket]=(m[r.sirket]||0)+(r.buyukluk_tl||0));
 const s=Object.entries(m).sort((a,b)=>b[1]-a[1]),mx=s[0][1],box=$('#sirket');
 s.forEach(([k,v])=>{const r=el('div','bar');r.append(el('span',null,k));const b=el('i');b.style.width=(v/mx*100)+'%';const w=el('div');w.append(b);r.append(w,el('span','mut',short(v)));box.append(r)});
 let rows=t.slice(),key='buyukluk_tl',dir=-1,q='';
 const cols=[['kod','Kod'],['unvan','Unvan'],['sirket','Şirket'],['kanit','Eşleşme'],['son_gecerli_tarih','Son geçerli gün'],['ilk_sifir_tarih','İlk sıfır gün'],['spark','Fiyat seyri'],['son_gecerli_fiyat','Son fiyat',1],['yatirimci','Yatırımcı',1],['buyukluk_tl','Büyüklük (TL)',1]];
 const th=$('#thead');cols.forEach(([k,l,n])=>{const h=el('th',n?'n':'',l);h.tabIndex=0;h.onclick=h.onkeydown=ev=>{if(ev.type==='keydown'&&ev.key!=='Enter')return;dir=key===k?-dir:-1;key=k;draw()};th.append(h)});
 function draw(){const tb=$('#tbody');tb.replaceChildren();
  const F=rows.filter(r=>!q||(r.kod+' '+r.unvan+' '+r.sirket).toLowerCase().includes(q));const qc=$('#qn');if(qc)qc.textContent=F.length?F.length+' / '+rows.length+' fon':'Eşleşen fon yok';F.sort((a,b)=>{const x=a[key],y=b[key];if(x==null)return 1;if(y==null)return -1;return (x>y?1:x<y?-1:0)*dir}).forEach(r=>{
   const tr=el('tr');const kt=el('td');const ka=el('a',null,r.kod);ka.href='zaman.html#fon-'+encodeURIComponent(r.kod);ka.title='Fiyat, büyüklük ve yatırımcı grafikleri';kt.append(ka);tr.append(kt,el('td','u',r.unvan||''),el('td',null,r.sirket));
   const c=el('td');c.append(el('span','pill '+(r.kanit==='OLASI_ESLESME'?'warn':'ok'),r.kanit==='ESLESTI_BIREBIR'?'BİREBİR':r.kanit==='ESLESTI_KAP_TEFAS_ADI'?'KAP/TEFAS ADI':'OLASI'));tr.append(c);
   tr.append(el('td',null,r.son_gecerli_tarih||'—'),el('td',null,r.ilk_sifir_tarih||'—'),spark(r.spark),el('td','n',r.son_gecerli_fiyat==null?'—':nf.format(r.son_gecerli_fiyat)),el('td','n',r.yatirimci==null?'—':nf.format(r.yatirimci)),el('td','n',r.buyukluk_tl==null?'—':nf.format(Math.round(r.buyukluk_tl))));tb.append(tr)})}
 $('#q').oninput=e=>{q=e.target.value.toLowerCase();draw()};draw();
}
function spark(v){const td=el('td');if(!v||v.length<2){td.textContent='—';return td}
 const W=70,H=20,mn=Math.min(...v),mx=Math.max(...v),sp=(mx-mn)||1;
 const pts=v.map((y,i)=>(i/(v.length-1)*W).toFixed(1)+','+(H-2-(y-mn)/sp*(H-4)).toFixed(1)).join(' ');
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('width',W);s.setAttribute('height',H);s.setAttribute('role','img');s.setAttribute('aria-label','Son '+v.length+' geçerli günün fiyat seyri');
 const pl=document.createElementNS(ns,'polyline');pl.setAttribute('points',pts);pl.setAttribute('fill','none');pl.setAttribute('stroke','var(--accent)');pl.setAttribute('stroke-width','1.5');s.append(pl);td.append(s);return td}
function akis(d){
 {const S=(d.sirket_akis||[]).slice(0,15),tb=$('#ak-s'),sg=v=>(v>0?'+':v<0?'-':'')+short(Math.abs(v));if(tb){tb.replaceChildren();S.forEach(v=>{const tr=el('tr');[v.sirket,String(v.fon),short(v.giris_tl),'-'+short(Math.abs(v.cikis_tl)),sg(v.net_tl),short(v.buyukluk_tl),(v.buyukluk_tl?(v.net_tl/v.buyukluk_tl*100).toFixed(2).replace('.',','):'0')+'%'].forEach((x,i)=>tr.append(el('td',i?'n':null,x)));tb.append(tr)});
  const g=$('#ak-g'),T=(d.sirket_akis||[]).reduce((q,v)=>q+v.net_tl,0);if(g)g.textContent=`${nf.format((d.sirket_akis||[]).length)} şirket, ${nf.format(d.akis_n)} aktif fon. Tüm şirketlerin toplam net türetilmiş akışı ${sg(T)}. Akış = pay farkı × fiyat (türetilmiş); doğrulanmış nakit akışı değildir ve nedenini göstermez.`}}
 $('#cumle').textContent=`Veri günü ${d.veri_tarihi}. Tasfiye dışı ${nf.format(d.akis_n)} aktif fon değerlendirildi.`;
 const tur=u=>{u=(u||'').toLocaleUpperCase('tr');return u.includes('PARA PİYASASI')?'Para piyasası':u.includes('HİSSE SENEDİ')?'Hisse senedi':(u.includes('DÖVİZ')||u.includes('ALTIN')||u.includes('KIYMETLİ MADEN')||u.includes('EUROBOND'))?'Döviz / altın / kıymetli maden':u.includes('BORÇLANMA')?'Borçlanma araçları':'Diğer'};
 const A=(d.akis_tum||[...d.akis_giris,...d.akis_cikis]).map(r=>({...r,tur:tur(r.unvan),oran:r.buyukluk_tl?r.akis_tl/(r.buyukluk_tl+Math.max(-r.akis_tl,0)):0})),ts=$('#ak-t'),os=$('#ak-o');
 ts.add(new Option('Tümü','')); [...new Set(A.map(r=>r.tur))].sort().forEach(t=>ts.add(new Option(t,t)));
 function drawA(){const tb=$('#tbody');tb.replaceChildren();const k=os.value,L=A.filter(r=>!ts.value||r.tur===ts.value);
  const gi=L.filter(r=>r.akis_tl>=0).sort((a,b)=>(k==='akis_tl'?b.akis_tl-a.akis_tl:Math.abs(b[k]||0)-Math.abs(a[k]||0))).slice(0,15),ci=L.filter(r=>r.akis_tl<0).sort((a,b)=>(k==='akis_tl'?a.akis_tl-b.akis_tl:Math.abs(b[k]||0)-Math.abs(a[k]||0))).slice(0,15);
  $('#ak-i').textContent=`${ts.value||'Tüm türler'}: en büyük ${gi.length} giriş ve ${ci.length} çıkış gösteriliyor (tüm ${nf.format(A.filter(r=>!ts.value||r.tur===ts.value).length)} fon içinden). Tür, fon unvanındaki kelimelerden çıkarılır.`;
  [['Giriş',gi],['Çıkış',ci]].forEach(([y,list])=>list.forEach(r=>{const tr=el('tr');tr.append(el('td',r.akis_tl>=0?'ok':'bad',y),el('td',null,r.kod),el('td','u',r.unvan),el('td','n',nf.format(r.akis_tl)),el('td','n',nf.format(Math.round(r.buyukluk_tl))),el('td','n',r.pay_degisim==null?'—':(r.pay_degisim>0?'+':'')+(r.pay_degisim*100).toFixed(1).replace('.',',')+'%'),el('td','n',r.yatirimci_fark==null?'—':(r.yatirimci_fark>0?'+':'')+nf.format(r.yatirimci_fark)));tb.append(tr)}))}
 ts.onchange=os.onchange=drawA;drawA();
}
