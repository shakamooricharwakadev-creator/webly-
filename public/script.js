(function(){
 var max=12,n=12;
 var c=document.getElementById('count'),f=document.getElementById('fill'),b=document.getElementById('buy'),m=document.getElementById('msg');
 document.querySelector('.school .btn').addEventListener('click',function(){$('fk').selectedIndex=4;});
 function draw(){
  c.textContent=n;c.classList.toggle('low',n<=3);
  f.style.width=Math.min(100,n/max*100)+'%';f.style.background=n<=3?'#D9482B':'';
  b.disabled=n===0;b.style.opacity=n===0?.5:1;
  if(n===0)m.textContent='Sold out for everyone. Scan the QR code to add more.';
 }
 b.addEventListener('click',function(){if(n>0){n--;m.textContent='One bought. Every shopper now sees '+n+' left.';draw();}});
 document.getElementById('scan').addEventListener('click',function(){n=Math.min(max,n+5);m.textContent='Stock added. Shoppers see '+n+' left.';draw();});
 draw();
})();
(function(){
 var $=function(i){return document.getElementById(i)};
 var C={};
 var map={Basic:0,Medium:1,Powerful:2};
 document.querySelectorAll('.plan .btn').forEach(function(a){a.addEventListener('click',function(){var t=a.closest('.plan').querySelector('h3').textContent;$('fk').selectedIndex=map[t]||0;});});
 document.querySelector('.gift .btn').addEventListener('click',function(){$('fk').selectedIndex=3;});
 function show(t,ok){var e=$('err');e.textContent=t;e.classList.toggle('ok',!!ok);}

 /* Contact details come from the server (set in the admin panel) */
 function links(){
  function set(id,href,txt){var a=$(id);if(!href){a.hidden=true;return;}a.href=href;if(txt)a.textContent=txt;a.hidden=false;}
  set('lnk-call',C.phone?'tel:+'+C.phone:'',C.phoneDisplay||('+'+C.phone));
  set('lnk-wa',C.whatsapp?'https://wa.me/'+C.whatsapp:'');
  set('lnk-tg',C.telegram?'https://t.me/'+C.telegram:'');
  set('lnk-ig',C.instagram?'https://instagram.com/'+C.instagram:'');
 }
 fetch('/api/config').then(function(r){return r.ok?r.json():{};}).then(function(j){C=j||{};links();}).catch(function(){});

 function data(){
  var d={name:$('fn').value.trim(),phone:$('fp').value.trim(),pkg:$('fk').value,details:$('fw').value.trim(),hp:$('hp').value};
  if(!d.name||!d.phone){show('Add your name and mobile number so we can reach you.');return null;}
  show('');return d;
 }
 function text(d){return 'New Webly booking\nName: '+d.name+'\nMobile: '+d.phone+'\nPackage: '+d.pkg+'\nDetails: '+(d.details||'-');}

 /* Main button: goes to our server, which alerts the owner on Telegram automatically */
 $('sendbk').addEventListener('click',function(){
  var d=data();if(!d)return;
  var b=$('sendbk');b.disabled=true;
  fetch('/api/booking',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
   .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
   .then(function(x){
    if(x.ok){show('Thank you! We received your booking and will contact you soon.',true);$('fn').value='';$('fp').value='';$('fw').value='';}
    else show(x.j.error||'Something went wrong. Please try WhatsApp or call us.');
   })
   .catch(function(){show('Could not send. Please try WhatsApp or call us.');})
   .then(function(){b.disabled=false;});
 });

 /* Backup buttons: open the chat app with the message ready (customer taps Send) */
 $('sendwa').addEventListener('click',function(){var d=data();if(!d)return;if(!C.whatsapp){show('WhatsApp is not available right now.');return;}window.open('https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(text(d)),'_blank','noopener');});
 $('sendtg').addEventListener('click',function(){var d=data();if(!d)return;if(!C.telegram){show('Telegram is not available right now.');return;}window.open('https://t.me/'+C.telegram+'?text='+encodeURIComponent(text(d)),'_blank','noopener');});
 $('sendem').addEventListener('click',function(){var d=data();if(!d)return;if(!C.email){show('Email is not available right now.');return;}location.href='mailto:'+C.email+'?subject='+encodeURIComponent('New Webly booking')+'&body='+encodeURIComponent(text(d));});
})();
