// Veri tazelik bekçisi: son işlem günü 3 iş gününden eskiyse sayfanın başında uyarı gösterir.
(function(){
 // Resmî tatiller (borsa kapalı): sabit günler + 2027 bayramları. Dini bayram tarihleri Diyanet takvimine göre yılda bir doğrulanmalı.
 const TATIL=new Set(['2027-01-01','2027-03-09','2027-03-10','2027-03-11','2027-04-23','2027-05-01','2027-05-17','2027-05-18','2027-05-19','2027-07-15','2027-08-30','2027-10-29']);
 function isg(a,b){let n=0;const d=new Date(a+'T00:00:00Z'),e=new Date(b+'T00:00:00Z');while(d<e){d.setUTCDate(d.getUTCDate()+1);const w=d.getUTCDay();if(w!==0&&w!==6&&!TATIL.has(d.toISOString().slice(0,10)))n++}return n}
 fetch('bugun.json',{cache:'no-store'}).then(r=>r.json()).then(b=>{
  const now=new Date(Date.now()+3*3600e3).toISOString().slice(0,10),n=isg(b.tarih,now);
  if(n<=3)return;
  const p=document.createElement('p');p.className='card bad';p.setAttribute('role','status');
  p.textContent=`Veri güncel olmayabilir: son işlem günü ${b.tarih}, aradan ${n} iş günü geçti. Günlük toplama durmuş olabilir; sayılar son bilinen durumu gösterir.`;
  const nav=document.querySelector('nav');if(nav)nav.after(p);else document.body.prepend(p)}).catch(()=>{})})();
