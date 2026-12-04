(function(){
var $=function(i){return document.getElementById(i)};
var DISC=0.10, WA="", C={};
var coupon=null;
var GST_RATE=0; /* set 18 to add 18% GST on top of every price; 0 means prices include all taxes */
var COMPANY={name:"Webly",address:"Your address, City, Telangana",gstin:"GSTIN: add your GST number here"};
/* Market prices here are only a fallback. Real prices come from the admin panel (/api/prices). */
var packages=[
 {id:"basic",name:"Basic",market:25000,for:"A simple shop window where customers see your products and place an order.",
  f:["Shop details page: name, address, timings, map, phone","Product catalogue with photos, categories and search","Cart and order form for customers","New orders sent to you by email","Owner-only admin panel to see orders","Up to 50 products added by us"]},
 {id:"medium",name:"Medium",market:55000,most:true,for:"You manage your own products and orders. No developer needed.",
  f:["Everything in Basic","Add products yourself, by hand, any time","Take product photos with your phone and upload","Edit price and details, hide or delete products","Order status: new, packed, out for delivery, delivered","Customer list and order history in the admin panel","Offer banner and an out-of-stock marker","Unlimited products"]},
 {id:"powerful",name:"Powerful",market:130000,for:"A full shop system with scanning, live stock and secure payments.",
  f:["Everything in Medium","QR code scanning: scan an item to add or find it","Live stock count that drops after every purchase","Low-stock alerts on your phone","Easy re-add of stock when new items arrive","Secure online payments: UPI, cards, net banking","Each customer sees only their own data","Sales reports by day, week and month","Printable bills and order slips","WhatsApp and Telegram alerts for every order"]},
 {id:"wedding",name:"Wedding invitation website",event:true,market:12000,for:"An invitation your guests open from one WhatsApp link.",
  f:["Couple's story and photos","Event schedule with dates and venues","Map and directions for every venue","Photo and video gallery","Guest RSVP form, replies sent to you","Music and a countdown to the big day"]},
 {id:"birthday",name:"Birthday invitation page",event:true,market:5000,for:"A bright page for the party, shared in one tap.",
  f:["Photo and video page","Party time, place and map","Guests send wishes and RSVP","Music and a countdown","Share by one link"]},
 {id:"school",name:"School website",event:true,market:45000,for:"A trusted face for your school, with parents in mind.",
  f:["Home, about, classes and facilities pages","Admission enquiry form, sent to the school office","Notice board and events you can update","Teachers and staff pages","Photo and video gallery","Fee details and downloads: forms and circulars","Parent contact and map","Admin panel for the school office"]},
 {id:"college",name:"College website",event:true,market:85000,for:"For courses, admissions and student life.",
  f:["Everything in School","Departments, courses and faculty pages","Online admission and enquiry form","Placements and results pages","Notices and exam timetable uploads","Events, clubs and gallery"]}
];
var addons=[
 {id:"pay",name:"Online payments",d:"UPI, cards and net banking with a secure gateway.",market:6000,inc:["powerful"]},
 {id:"alerts",name:"WhatsApp and Telegram order alerts",d:"Every new order lands on your phone at once.",market:2500,inc:["powerful"]},
 {id:"qr",name:"QR code scanning",d:"Scan items to add, find or sell them.",market:9000,inc:["powerful"],only:["medium"]},
 {id:"stock",name:"Live stock count",d:"Stock drops after each order. Easy re-add.",market:10000,inc:["powerful"],only:["medium"]},
 {id:"accounts",name:"Customer accounts, like Amazon",d:"Shoppers sign up, log in, save addresses, see old orders and reorder in one tap.",market:15000},
 {id:"reviews",name:"Customer reviews and ratings",d:"Shoppers rate products with stars and write reviews. You approve or hide them.",market:7000},
 {id:"domain",name:"Domain and hosting, 1 year",d:"Your own web address like yourshop.in.",market:4000},
 {id:"logo",name:"Logo and brand kit",d:"Logo, colours and a banner for social media.",market:3500},
 {id:"seo",name:"Google search setup",d:"So people nearby find you on Google and Maps.",market:6000},
 {id:"coupon",name:"Discount coupons and offers",d:"Festival offers and coupon codes at checkout.",market:4000},
 {id:"invoice",name:"GST invoice PDF",d:"An invoice sent to the customer automatically.",market:5000},
 {id:"delivery",name:"Delivery tracking",d:"Customers see where their order is.",market:8000},
 {id:"lang",name:"Telugu, Hindi and English",d:"Customers choose their own language.",market:5000},
 {id:"pwa",name:"Install as a phone app",d:"Customers add your site to their home screen.",market:12000},
 {id:"care",name:"Care plan, per month",d:"Daily backup, security checks and quick fixes.",market:1500,monthly:true}
];
function inr(n){return "₹"+Math.round(n).toLocaleString("en-IN")}
/* our price = market minus discount, rounded down so it always ends in 99 */
function ours(m){var r=m*(1-DISC);return r<100?Math.max(Math.round(r),0):Math.floor(r/100)*100-1}
function get(u){return fetch(u).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function find(list,id){for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i]}

function build(){
 $("disc").textContent=Math.round(DISC*100);
 var al=$("addonList"),sel=$("pkgSelect"),n={shop:0,event:0};
 packages.forEach(function(p){
  p.price=ours(p.market);
  var k=p.event?"event":"shop",box=$(p.event?"eventList":"pkgList");n[k]++;
  var lis=p.f.map(function(x){return "<li>"+x+"</li>"}).join("");
  box.insertAdjacentHTML("beforeend",'<article class="rate"><div class="no">'+n[k]+'</div><div><h3>'+p.name+'</h3><p class="for">'+p.for+'</p>'+(p.most?'<p class="most">Most shops pick this one</p>':"")+'<ul>'+lis+'</ul><a class="take" href="#bill" data-pick="'+p.id+'">Take this one</a></div><div class="cost"><span class="mkt">others charge <s>'+inr(p.market)+'</s></span><span class="our">'+inr(p.price)+'</span><span class="sv">you keep '+inr(p.market-p.price)+'</span></div></article>');
  sel.insertAdjacentHTML("beforeend",'<option value="'+p.id+'">'+p.name+" – "+inr(p.price)+"</option>");
 });
 addons.forEach(function(a){
  a.price=ours(a.market);
  al.insertAdjacentHTML("beforeend",'<li id="ad-'+a.id+'"><label><input type="checkbox" id="chk-'+a.id+'"><span class="n">'+a.name+'</span><i class="dots"></i><span class="pr" id="pr-'+a.id+'"></span></label><span class="d">'+a.d+'</span></li>');
 });
 var d=new Date(),p2=function(x){return(x<10?"0":"")+x};
 $("invNo").textContent="WB-"+d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+"-"+(1000+Math.floor(Math.random()*9000));
 $("invDate").textContent=d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
 $("coName").textContent=COMPANY.name;$("coAddr").textContent=COMPANY.address;$("coGst").textContent=COMPANY.gstin;
 $("coContact").textContent=[C.phoneDisplay||(C.phone?"+"+C.phone:""),C.email||""].filter(Boolean).join("  |  ");
 sel.value="medium";
 sel.addEventListener("change",update);
 al.addEventListener("change",update);
 $("custName").addEventListener("input",update);
 $("couponBtn").addEventListener("click",applyCoupon);
 $("printBtn").addEventListener("click",function(){window.print()});
 document.querySelectorAll("[data-pick]").forEach(function(b){b.addEventListener("click",function(){sel.value=b.getAttribute("data-pick");update()})});
 update();
}
function applyCoupon(){
 var code=$("couponCode").value.trim(),m=$("couponMsg");
 if(!code){coupon=null;m.textContent="";m.className="";update();return}
 fetch("/api/coupon",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:code})})
  .then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,j:j}})})
  .then(function(r){
   if(r.ok){coupon={code:r.j.code,type:r.j.type,value:r.j.value};m.textContent="Coupon applied.";m.className="good"}
   else{coupon=null;m.textContent=r.j.error||"This code is not valid.";m.className="bad"}
   update();
  }).catch(function(){coupon=null;m.textContent="Could not check the code. Try again.";m.className="bad";update()});
}
function row(i,n,v){return "<tr><td>"+i+"</td><td>"+n+"</td><td>"+v+"</td></tr>"}
function update(){
 var pkg=find(packages,$("pkgSelect").value),sub=pkg.price,monthly=0,picked=[],i=1,rows=[row(i,pkg.name,inr(pkg.price))];
 addons.forEach(function(a){
  var box=$("chk-"+a.id),li=$("ad-"+a.id),pr=$("pr-"+a.id);
  var inc=!!(a.inc&&a.inc.indexOf(pkg.id)>-1),hide=!!(a.only&&a.only.indexOf(pkg.id)<0&&!inc);
  li.style.display=hide?"none":"";
  box.disabled=inc;
  if(inc)box.checked=true;else if(box.getAttribute("data-was")==="1")box.checked=false;
  box.setAttribute("data-was",inc?"1":"0");
  pr.innerHTML=inc?'<span class="inc">included</span>':"<s>"+inr(a.market)+"</s><b>"+inr(a.price)+"</b>"+(a.monthly?" a month":"");
  if(!inc&&!hide&&box.checked){
   if(a.monthly){monthly+=a.price}
   else{sub+=a.price;i++;rows.push(row(i,a.name,inr(a.price)))}
   picked.push(a.name+(a.monthly?" (monthly)":""));
  }
 });
 var off=0;if(coupon){off=coupon.type==='percent'?Math.round(sub*coupon.value/100):Math.min(coupon.value,sub)}var net=sub-off,gst=GST_RATE?Math.round(net*GST_RATE/100):0,total=net+gst;
 $("lines").innerHTML=rows.join("");
 $("foot").innerHTML='<tr><td></td><td>Subtotal</td><td>'+inr(sub)+'</td></tr>'+(off?'<tr><td></td><td>Coupon '+coupon.code+'</td><td>-'+inr(off)+'</td></tr>':'')+(GST_RATE?'<tr><td></td><td>GST ('+GST_RATE+'%)</td><td>'+inr(gst)+'</td></tr>':'<tr><td></td><td>Taxes</td><td>Included</td></tr>')+'<tr class="grand"><td></td><td>Total</td><td>'+inr(total)+'</td></tr>';
 $("monthly").textContent=monthly?"Plus care plan: "+inr(monthly)+" every month.":"";
 var who=$("custName").value.trim();
 var msg="Hi, "+(who?"I'm "+who+". ":"")+"I'd like the "+pkg.name+" ("+inr(pkg.price)+")"+(picked.length?" with: "+picked.join(", "):"")+(off?". Coupon "+coupon.code+" applied (-"+inr(off)+")":"")+". Total: "+inr(total)+(monthly?" + "+inr(monthly)+"/month":"")+".";
 $("waBtn").href=WA?"https://wa.me/"+WA+"?text="+encodeURIComponent(msg):"/#contact";
}
function links(){
 function set(id,href,txt){var a=$(id);if(!href){a.hidden=true;return}a.href=href;if(txt)a.textContent=txt;a.hidden=false}
 set("lnk-call",C.phone?"tel:+"+C.phone:"",C.phoneDisplay||("+"+C.phone));
 set("lnk-wa",C.whatsapp?"https://wa.me/"+C.whatsapp:"");
 set("lnk-tg",C.telegram?"https://t.me/"+C.telegram:"");
 set("lnk-ig",C.instagram?"https://instagram.com/"+C.instagram:"");
}
Promise.all([get("/api/prices"),get("/api/config")]).then(function(r){
 var p=r[0];C=r[1]||{};WA=C.whatsapp||"";
 if(p){
  if(typeof p.discount==="number")DISC=p.discount/100;
  (p.packages||[]).forEach(function(x){var t=find(packages,x.id);if(t)t.market=x.market});
  (p.addons||[]).forEach(function(x){var t=find(addons,x.id);if(t)t.market=x.market});
 }
 links();build();
});
})();
