(function(){
var $=function(i){return document.getElementById(i)};
var WA="",C={},coupon=null,typeId="clothing",checked={};
var GST_RATE=0; /* set 18 to add 18 percent GST on top; 0 means prices include all taxes */
var COMPANY={name:"Webly",address:"Your address, City, Telangana",gstin:"GSTIN: add your GST number here"};
/* These prices are only a fallback. Real prices come from your admin panel. */
var P={base:6999,specials:{"wedding": 7999, "birthday": 3999, "school": 24999, "college": 39999}};
var types=[{"id": "clothing", "name": "Clothing shop", "group": "shop"}, {"id": "kirana", "name": "Kirana shop", "group": "shop"}, {"id": "printing", "name": "Printing and designing shop", "group": "shop"}, {"id": "drycleaning", "name": "Dry cleaning shop", "group": "shop"}, {"id": "other", "name": "Other shop", "group": "shop"}, {"id": "wedding", "name": "Wedding invitation website", "group": "invite"}, {"id": "birthday", "name": "Birthday invitation page", "group": "invite"}, {"id": "school", "name": "School website", "group": "inst"}, {"id": "college", "name": "College website", "group": "inst"}];
var INC={
 shop:["Your shop profile: name, about and photos","Your products with photos and prices","Location with map and directions","Timings and contact details","WhatsApp and call buttons","Mobile-friendly design","Owner-only admin panel","Free security padlock (SSL)","30 days of free fixes"],
 wedding:["Couple's story and photos","Event schedule with dates","Venue map and directions","Photo gallery","Guest RSVP form, sent to you","Share with one WhatsApp link","30 days of free fixes"],
 birthday:["Photo page","Party time, place and map","Guest wishes and RSVP","Share with one WhatsApp link","30 days of free fixes"],
 school:["Home, about, classes and facilities","Admission enquiry form","Notice board and events you can update","Teachers and staff pages","Photo gallery","Contact details and map","Owner-only admin panel","30 days of free fixes"],
 college:["Courses, departments and faculty","Admission enquiry form","Notices and exam timetables","Placements and results pages","Photo gallery","Contact details and map","Owner-only admin panel","30 days of free fixes"]
};
var A=[{"id": "order", "name": "Online ordering", "d": "Customers add items to a cart and place an order. You get it on your phone.", "price": 3999, "t": ["shop"]}, {"id": "addprod", "name": "Add and edit products yourself", "d": "Add, change or hide products any time, no developer needed.", "price": 2999, "t": ["shop"]}, {"id": "photos", "name": "Product photos from your phone", "d": "Take a photo with your phone camera and upload it straight into your shop.", "price": 1499, "t": ["shop"]}, {"id": "status", "name": "Order status and customer list", "d": "Mark orders new, packed, out for delivery, delivered. See every customer.", "price": 1999, "t": ["shop"]}, {"id": "pay", "name": "Online payments", "d": "UPI, cards and net banking with a secure gateway.", "price": 4999, "t": ["shop"]}, {"id": "qr", "name": "QR code scanning", "d": "Scan items to add, find or sell them.", "price": 5999, "t": ["shop"]}, {"id": "stock", "name": "Live stock count", "d": "Stock drops after every purchase, with low-stock alerts and easy re-add.", "price": 5999, "t": ["shop"]}, {"id": "accounts", "name": "Customer accounts, like Amazon", "d": "Shoppers sign up, log in, save addresses, see old orders and reorder in one tap.", "price": 8999, "t": ["shop"]}, {"id": "reviews", "name": "Customer reviews and ratings", "d": "Customers rate and review. You approve or hide them.", "price": 3999, "t": ["shop"]}, {"id": "coupon", "name": "Discount coupons and offers", "d": "Festival offers and coupon codes at checkout.", "price": 2499, "t": ["shop"]}, {"id": "alerts", "name": "WhatsApp and Telegram order alerts", "d": "Every new order lands on your phone at once.", "price": 1499, "t": ["shop"]}, {"id": "invoice", "name": "GST invoice PDF", "d": "An invoice sent to the customer automatically.", "price": 2999, "t": ["shop"]}, {"id": "delivery", "name": "Delivery tracking", "d": "Customers see where their order is.", "price": 4999, "t": ["shop"]}, {"id": "gallery", "name": "Photo gallery", "d": "A gallery of your shop and your work.", "price": 1499, "t": ["shop"]}, {"id": "sizecolor", "name": "Size and colour options", "d": "Customers pick size and colour on each product.", "price": 2499, "t": ["clothing"]}, {"id": "arrivals", "name": "New arrivals section", "d": "A front-page section for your latest designs.", "price": 999, "t": ["clothing"]}, {"id": "weightopt", "name": "Weight and quantity options", "d": "Sell by kg, gram, litre or packet.", "price": 1999, "t": ["kirana"]}, {"id": "slots", "name": "Home delivery slots", "d": "Customers choose a delivery time slot.", "price": 2999, "t": ["kirana"]}, {"id": "khata", "name": "Monthly khata (credit ledger)", "d": "Track what regular customers owe, with reminders.", "price": 5999, "t": ["kirana"]}, {"id": "quotefile", "name": "Quote request with file upload", "d": "Customers upload their design or file and ask for a price.", "price": 4999, "t": ["printing"]}, {"id": "ratelist", "name": "Price list by size and quantity", "d": "A clear rate chart for paper sizes and quantities.", "price": 1999, "t": ["printing"]}, {"id": "portfolio", "name": "Past work gallery", "d": "Show your best prints and designs.", "price": 1499, "t": ["printing"]}, {"id": "proof", "name": "Online proof approval", "d": "Customers approve the design before you print.", "price": 3999, "t": ["printing"]}, {"id": "trackprint", "name": "Order tracking", "d": "Design, printing, ready: customers see every step.", "price": 2999, "t": ["printing"]}, {"id": "pickup", "name": "Pickup and delivery slots", "d": "Customers book a pickup and delivery time.", "price": 4499, "t": ["drycleaning"]}, {"id": "garment", "name": "Price list per garment", "d": "A rate list for every type of clothing.", "price": 1499, "t": ["drycleaning"]}, {"id": "trackdc", "name": "Order tracking", "d": "Received, cleaning, ready: customers see every step.", "price": 2999, "t": ["drycleaning"]}, {"id": "ready", "name": "Clothes ready reminder", "d": "A WhatsApp message when the order is ready.", "price": 1999, "t": ["drycleaning"]}, {"id": "monthly", "name": "Monthly plan for regular customers", "d": "Subscription plans for families and offices.", "price": 3999, "t": ["drycleaning"]}, {"id": "feepay", "name": "Online fee payment", "d": "Parents and students pay fees online.", "price": 4999, "t": ["inst"]}, {"id": "login", "name": "Student and parent login", "d": "A private login to see notices, results and fees.", "price": 8999, "t": ["inst"]}, {"id": "calendar", "name": "Events calendar", "d": "A calendar of exams, holidays and events.", "price": 1499, "t": ["inst"]}, {"id": "album", "name": "Guest photo album", "d": "Guests upload and see photos from the day.", "price": 1999, "t": ["invite"]}, {"id": "music", "name": "Music and countdown", "d": "Background music and a countdown to the big day.", "price": 999, "t": ["invite"]}, {"id": "chatbot", "name": "AI voice chatbot", "d": "Talks to your customers by voice and text. Answers about products, timings and prices, any time of day.", "price": 9999, "t": ["shop", "inst"]}, {"id": "seo", "name": "Google search setup", "d": "So people nearby find you on Google and Maps.", "price": 3999, "t": ["shop", "inst"]}, {"id": "pwa", "name": "Install as a phone app", "d": "Visitors add your site to their home screen.", "price": 5999, "t": ["shop", "inst"]}, {"id": "domain", "name": "Domain and hosting, 1 year", "d": "Your own web address like yourshop.in.", "price": 2499, "t": ["all"]}, {"id": "logo", "name": "Logo and brand kit", "d": "Logo, colours and a banner for social media.", "price": 1999, "t": ["all"]}, {"id": "lang", "name": "Telugu, Hindi and English", "d": "Visitors choose their own language.", "price": 2999, "t": ["all"]}, {"id": "care", "name": "Care plan, per month", "d": "Daily backup, security checks and quick fixes.", "price": 999, "t": ["all"], "monthly": true}];
function inr(n){return "\u20b9"+Math.round(n).toLocaleString("en-IN")}
function get(u){return fetch(u).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function find(l,id){for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i]}
function type(){return find(types,typeId)}
function basePrice(){var t=type();return t.group==="shop"?P.base:P.specials[t.id]}
function rel(a){var t=type();return a.t.indexOf("all")>-1||a.t.indexOf(t.id)>-1||a.t.indexOf(t.group)>-1}

function build(){
 var sel=$("typeSelect"),g1='<optgroup label="Shops">',g2='<optgroup label="Invitations and institutions">';
 types.forEach(function(t){var o='<option value="'+t.id+'">'+t.name+'</option>';if(t.group==="shop")g1+=o;else g2+=o});
 sel.innerHTML=g1+"</optgroup>"+g2+"</optgroup>";
 sel.value=typeId;
 var d=new Date(),p2=function(x){return(x<10?"0":"")+x};
 $("invNo").textContent="WB-"+d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+"-"+(1000+Math.floor(Math.random()*9000));
 $("invDate").textContent=d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
 $("coName").textContent=COMPANY.name;$("coAddr").textContent=COMPANY.address;$("coGst").textContent=COMPANY.gstin;
 $("coContact").textContent=[C.phoneDisplay||(C.phone?"+"+C.phone:""),C.email||""].filter(Boolean).join("  |  ");
 sel.addEventListener("change",function(){typeId=sel.value;renderType()});
 $("addonList").addEventListener("change",function(e){var id=e.target.id.replace("chk-","");checked[id]=e.target.checked;update()});
 $("custName").addEventListener("input",update);
 $("couponBtn").addEventListener("click",applyCoupon);
 $("printBtn").addEventListener("click",function(){window.print()});
 renderType();
}
function renderType(){
 var t=type();
 $("typeName").textContent=t.name;$("invType").textContent=t.name;
 $("basePrice").textContent=inr(basePrice());
 $("incList").innerHTML=(INC[t.id]||INC[t.group]).map(function(x){return "<li>"+x+"</li>"}).join("");
 var list=A.filter(rel).map(function(a,i){return{a:a,i:i,s:a.t.indexOf(t.id)>-1?0:1}});
 list.sort(function(x,y){return x.s-y.s||x.i-y.i});
 $("addonList").innerHTML=list.map(function(o){var a=o.a;
  return '<li><label><input type="checkbox" id="chk-'+a.id+'"'+(checked[a.id]?" checked":"")+'><span class="n">'+a.name+'</span><i class="dots"></i><span class="pr"><b>'+inr(a.price)+'</b>'+(a.monthly?" a month":"")+'</span></label><span class="d">'+a.d+'</span></li>'}).join("");
 update();
}
function row(i,n,v){return "<tr><td>"+i+"</td><td>"+n+"</td><td>"+v+"</td></tr>"}
function update(){
 var t=type(),sub=basePrice(),monthly=0,picked=[],i=1,rows=[row(1,"Basic website: "+t.name,inr(sub))];
 A.forEach(function(a){
  if(!rel(a)||!checked[a.id])return;
  if(a.monthly){monthly+=a.price}else{sub+=a.price;i++;rows.push(row(i,a.name,inr(a.price)))}
  picked.push(a.name+(a.monthly?" (monthly)":""));
 });
 var off=0;if(coupon){off=coupon.type==="percent"?Math.round(sub*coupon.value/100):Math.min(coupon.value,sub)}
 var net=sub-off,gst=GST_RATE?Math.round(net*GST_RATE/100):0,total=net+gst;
 $("lines").innerHTML=rows.join("");
 $("foot").innerHTML='<tr><td></td><td>Subtotal</td><td>'+inr(sub)+'</td></tr>'+(off?'<tr><td></td><td>Coupon '+coupon.code+'</td><td>-'+inr(off)+'</td></tr>':'')+(GST_RATE?'<tr><td></td><td>GST ('+GST_RATE+' percent)</td><td>'+inr(gst)+'</td></tr>':'<tr><td></td><td>Taxes</td><td>Included</td></tr>')+'<tr class="grand"><td></td><td>Total</td><td>'+inr(total)+'</td></tr>';
 $("monthly").textContent=monthly?"Plus care plan: "+inr(monthly)+" every month.":"";
 var who=$("custName").value.trim();
 var msg="Hi, "+(who?"I'm "+who+". ":"")+"I'd like a website for my "+t.name+" ("+inr(basePrice())+")"+(picked.length?" with: "+picked.join(", "):"")+(off?". Coupon "+coupon.code+" applied (-"+inr(off)+")":"")+". Total: "+inr(total)+(monthly?" + "+inr(monthly)+"/month":"")+".";
 $("waBtn").href=WA?"https://wa.me/"+WA+"?text="+encodeURIComponent(msg):"/#contact";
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
  if(p.base)P.base=p.base;
  if(p.specials)for(var k in p.specials)P.specials[k]=p.specials[k];
  (p.addons||[]).forEach(function(x){var t=find(A,x.id);if(t)t.price=x.price});
 }
 links();build();
});
})();
