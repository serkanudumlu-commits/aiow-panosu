// Veri tazelik bekçisi: son işlem günü 3 iş gününden eskiyse sayfanın başında uyarı gösterir.
(function(){
 function isg(a,b){let n=0;const d=new Date(a+'T00:00:00Z'),e=new Date(b+'T00:00:00Z');while(d<e){d.setUTCDate(d.getUTCDate()+1);const w=d.getUTCDay();if(w!==0&&w!==6)n++}return n}
 fetch('bugun.json',{cache:'no-store'}).then(r=>r.json()).then(b=>{
  const now=new Date(Date.now()+3*3600e3).toISOString().slice(0,10),n=isg(b.tarih,now);
  if(n<=3)return;
  const p=document.createElement('p');p.className='card bad';p.setAttribute('role','status');
  p.textContent=`Veri güncel olmayabilir: son işlem günü ${b.tarih}, aradan ${n} iş günü geçti. Günlük toplama durmuş olabilir; sayılar son bilinen durumu gösterir.`;
  const nav=document.querySelector('nav');if(nav)nav.after(p);else document.body.prepend(p)}).catch(()=>{})})();
