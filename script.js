(function(){
  var DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], HOURS=[];
  for(var h=5;h<=22;h++){HOURS.push(h)}
  var store={}, KEY="weekly-planner-v1";
  try{store=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){store={}}
  function progress(){var b=document.querySelectorAll('input[type=checkbox][data-k]'),d=0;b.forEach(function(x){if(x.checked)d++});var p=b.length?Math.round(d*100/b.length):0;document.getElementById('barfill').style.width=p+'%';document.getElementById('progtxt').textContent=d+' of '+b.length+' ticked ('+p+'%)'}
  function grow(el){el.style.height='auto';el.style.height=el.scrollHeight+'px'}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}}
  function mondayOf(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());var w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);return x}
  function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
  function label(h){var s=h>=12?"PM":"AM";var n=h%12||12;return n+" "+s}
  function dflt(h){function f(x){return (x%12||12)+':00 '+(x%24>=12?'PM':'AM')}return f(h)+' - '+f(h+1)}
  var start=mondayOf(new Date());
  var sel=(new Date().getDay()+6)%7;
  function drawDays(){var g=document.getElementById('grid'),bx=document.getElementById('days'),o='';g.setAttribute('data-sel',sel);DAYS.forEach(function(n,i){o+='<button data-i="'+i+'" class="'+(i===sel?'on':'')+'">'+n+'</button>'});bx.innerHTML=o;bx.querySelectorAll('button').forEach(function(b){b.onclick=function(){sel=+b.getAttribute('data-i');drawDays()}})}

  function field(k,type,cls,ph){
    return '<textarea rows="1" data-k="'+k+'"'+(ph?' placeholder="'+ph+'"':'')+(cls?' class="'+cls+'"':'')+' aria-label="'+k.replace(/-/g," ")+'"></textarea>';
  }
  function build(){
    var wk=iso(start), now=iso(new Date()), cols=[];
    for(var i=0;i<7;i++){var d=new Date(start);d.setDate(d.getDate()+i);cols.push(d)}
    var html='<thead><tr><th class="t"></th>';
    cols.forEach(function(d,i){html+='<th data-d="'+i+'" class="'+(iso(d)===now?'today':'')+'">'+DAYS[i]+'<small>'+d.toLocaleDateString(undefined,{month:"short",day:"numeric"})+'</small></th>'});
    html+='</tr></thead><tbody><tr><th class="t">Top 5</th>';
    cols.forEach(function(d,i){
      html+='<td data-d="'+i+'" class="'+(iso(d)===now?'today':'')+'">';
      for(var p=0;p<5;p++){html+='<div class="pri"><input type="checkbox" data-k="pc-'+i+'-'+p+'" aria-label="Done">'+field('pt-'+i+'-'+p,'text','','Priority '+(p+1))+'</div>'}
      html+='</td>';
    });
    html+='</tr>';
    HOURS.forEach(function(h){
      html+='<tr><th class="t"><input type="text" class="tin" data-r="'+h+'" placeholder="7:00 AM - 8:00 AM" aria-label="Time"></th>';
      cols.forEach(function(d,i){html+='<td data-d="'+i+'" class="slot '+(iso(d)===now?'today':'')+'">'+field('s-'+i+'-'+h,'text')+'</td>'});
      html+='</tr>';
    });
    
    
    html+='</tbody>';
    document.getElementById('grid').innerHTML=html;
    drawDays();
    document.querySelectorAll('.tin').forEach(function(el){var h=el.getAttribute('data-r');el.value=store['__t'+h]||dflt(+h);el.addEventListener('input',function(){store['__t'+h]=el.value;save()})});

    var g='';
    for(var j=0;j<6;j++){g+='<div class="goal"><input type="checkbox" data-k="gc-'+j+'" aria-label="Done">'+field('gt-'+j,'text','','Goal '+(j+1))+'</div>'}
    document.getElementById('goals').innerHTML=g;

    var hb='<div class="habit"><span></span>'+DAYS.map(function(x){return '<span style="text-align:center">'+x[0]+'</span>'}).join('')+'</div>';
    for(var r=0;r<6;r++){
      hb+='<div class="habit">'+field('ht-'+r,'text','','Habit '+(r+1));
      for(var c=0;c<7;c++){hb+='<input type="checkbox" data-k="hc-'+r+'-'+c+'" aria-label="'+DAYS[c]+'">'}
      hb+='</div>';
    }
    document.getElementById('habits').innerHTML=hb;

    var end=new Date(start);end.setDate(end.getDate()+6);
    document.getElementById('range').textContent=start.toLocaleDateString(undefined,{month:"long",day:"numeric"})+" to "+end.toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"});
    document.getElementById('pick').value=wk;

    document.querySelectorAll('[data-k]').forEach(function(el){
      var key=wk+"|"+el.getAttribute('data-k'), v=store[key];
      if(el.type==='checkbox'){el.checked=!!v}else if(v!==undefined){el.value=v}
      if(el.tagName==='TEXTAREA'){grow(el);el.addEventListener('input',function(){grow(el)})}
      if(el.type==='checkbox'){progress()}
      el.addEventListener(el.type==='checkbox'?'change':'input',function(){
        store[key]=el.type==='checkbox'?el.checked:el.value;save();if(el.type==='checkbox'){progress()}
      });
    });
  }
  function shift(n){start.setDate(start.getDate()+n);build()}
  document.getElementById('prev').onclick=function(){shift(-7)};
  document.getElementById('next').onclick=function(){shift(7)};
  document.getElementById('today').onclick=function(){start=mondayOf(new Date());build()};
  document.getElementById('print').onclick=function(){window.print()};
  var remOn=!!store.__remind, fired={}, rb=document.getElementById('remind');
  var lead=store.__lead!==undefined?+store.__lead:10, ld=document.getElementById('lead');ld.value=lead;ld.addEventListener('input',function(){var v=parseInt(ld.value,10);if(isNaN(v))return;lead=Math.max(0,Math.min(180,v));store.__lead=lead;save()});
  function rbLabel(){rb.textContent='Reminders: '+(remOn?'On':'Off')}
  function toast(msg){var t=document.createElement('div');t.className='toast';t.textContent=msg;t.onclick=function(){t.remove()};document.body.appendChild(t);setTimeout(function(){t.remove()},20000)}
  function beep(){try{var c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);g.gain.value=.15;o.frequency.value=880;o.start();setTimeout(function(){o.stop();c.close()},350)}catch(e){}}
  function alertUser(ts,txt){var m=(lead>0?'In '+lead+' minute'+(lead===1?'':'s')+', ':'Now, ')+ts.trim()+': '+txt;toast(m);beep();try{if(window.Notification&&Notification.permission==='granted'){new Notification('Task reminder',{body:m})}}catch(e){}}
  function parseR(s){var p=String(s||'').split(/\s*(?:-|\u2013|\u2014|\bto\b)\s*/i),a=parseT(p[0]),b=p.length>1?parseT(p[1]):null;if(p.length>1&&a!==null&&b!==null&&!/[ap]\.?m?\.?\s*$/i.test(p[0])){var q=/([ap])\.?m?\.?\s*$/i.exec(p[1]);if(q){var k=q[1].toLowerCase(),a2=parseT(p[0]+' '+k+'m');if(a2!==null){a=a2;if(a>b){var a3=parseT(p[0]+' '+(k==='p'?'a':'p')+'m');if(a3!==null)a=a3}}}}return [a,b]}
  function parseT(s){var m=/^\s*(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m?\.?)?\s*$/i.exec(s||'');if(!m)return null;var h=+m[1],mi=+(m[2]||0),ap=m[3];if(mi>59)return null;if(ap){ap=ap[0].toLowerCase();if(h<1||h>12)return null;h=h%12+(ap==='p'?12:0)}else if(h>23)return null;return h*60+mi}
  function tick(){if(!remOn)return;var n=new Date(),nm=n.getHours()*60+n.getMinutes()+n.getSeconds()/60,day=(n.getDay()+6)%7,wk=iso(mondayOf(n));HOURS.forEach(function(h){var ts=store['__t'+h]||dflt(h),tm=parseR(ts)[0],txt=store[wk+'|s-'+day+'-'+h];if(tm===null||!txt||!txt.trim())return;var diff=tm-nm,k=iso(n)+'-'+h+'-'+tm;if(diff<=lead&&diff>lead-5&&!fired[k]){fired[k]=1;alertUser(ts,txt.trim())}})}
  rb.onclick=function(){remOn=!remOn;store.__remind=remOn;save();rbLabel();if(remOn){try{if(window.Notification&&Notification.permission==='default'){Notification.requestPermission()}}catch(e){}toast('Reminders on. Keep this page open so alerts can reach you.');beep()}};
  rbLabel();setInterval(tick,20000);tick();
  function icsEsc(s){return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')}
  function fold(l){var o='';while(l.length>73){o+=l.slice(0,73)+'\r\n ';l=l.slice(73)}return o+l}
  function p2(n){return String(n).padStart(2,'0')}
  function stamp(d,m){return d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'T'+p2(Math.floor(m/60))+p2(m%60)+'00'}
  document.getElementById('ics').onclick=function(){
    var wk=iso(start),ev=[],n=new Date();
    var dt=n.getUTCFullYear()+p2(n.getUTCMonth()+1)+p2(n.getUTCDate())+'T'+p2(n.getUTCHours())+p2(n.getUTCMinutes())+p2(n.getUTCSeconds())+'Z';
    for(var i=0;i<7;i++){
      var d=new Date(start);d.setDate(d.getDate()+i);
      HOURS.forEach(function(h){
        var txt=store[wk+'|s-'+i+'-'+h],rg=parseR(store['__t'+h]||dflt(h)),tm=rg[0];
        if(!txt||!txt.trim()||tm===null)return;
        var s=txt.trim(),first=s.split('\n')[0];
        ev.push(['BEGIN:VEVENT','UID:'+wk+'-'+i+'-'+h+'@weekly-planner','DTSTAMP:'+dt,'DTSTART:'+stamp(d,tm),'DTEND:'+stamp(d,Math.min((rg[1]!==null&&rg[1]>tm)?rg[1]:tm+60,1439)),'SUMMARY:'+icsEsc(first),'DESCRIPTION:'+icsEsc(s),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(first),'TRIGGER:'+(lead>0?'-PT'+lead+'M':'PT0M'),'END:VALARM','END:VEVENT'].map(fold).join('\r\n'));
      });
    }
    if(!ev.length){toast('Write some tasks first, then tap Add to calendar.');return}
    var text='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Weekly Planner//EN\r\nCALSCALE:GREGORIAN\r\n'+ev.join('\r\n')+'\r\nEND:VCALENDAR\r\n';
    var a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));
    a.download='weekly-planner-'+wk+'.ics';
    document.body.appendChild(a);a.click();a.remove();
    toast('Calendar file ready. Open it to add your tasks with alerts.');
  };
  document.getElementById('pick').onchange=function(e){
    if(e.target.value){var p=e.target.value.split("-");start=mondayOf(new Date(+p[0],+p[1]-1,+p[2]));build()}
  };
  build();
})();
