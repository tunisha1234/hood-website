(function(){
  'use strict';
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData=!!(navigator.connection&&navigator.connection.saveData);

  /* mobile menu */
  var burger=$('.burger'),menu=$('.menu');
  function setMenu(o){
    if(!burger||!menu)return;
    burger.setAttribute('aria-expanded',String(o));
    burger.setAttribute('aria-label',o?'Close menu':'Open menu');
    menu.classList.toggle('open',o);
    document.body.classList.toggle('menu-open',o);
  }
  if(burger){
    burger.addEventListener('click',function(){setMenu(burger.getAttribute('aria-expanded')!=='true')});
    $$('a',menu).forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
    window.addEventListener('resize',function(){if(window.innerWidth>=960)setMenu(false)});
  }

  /* scroll progress + hero parallax */
  var bar=$('#progress'),heroMedia=$('.hero video, .hero .bgimg'),ticking=false;
  function onScroll(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){
      var h=document.documentElement.scrollHeight-window.innerHeight;
      if(bar)bar.style.width=(h>0?window.scrollY/h*100:0)+'%';
      if(heroMedia&&!reduce&&window.scrollY<window.innerHeight*1.2){
        heroMedia.style.transform='translate3d(0,'+(window.scrollY*0.25)+'px,0) scale(1.08)';
      }
      ticking=false;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* reveal on scroll */
  var rv=$$('.rv');
  if('IntersectionObserver' in window&&!reduce){
    var ro=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}});
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){ro.observe(el)});
  }else rv.forEach(function(el){el.classList.add('in')});

  /* videos: background ones autoplay only while visible; content ones are tap-to-play and pause when off-screen */
  var bgs=$$('video[data-bg]');
  bgs.forEach(function(v){
    if(reduce||saveData){v.removeAttribute('autoplay');v.pause();v.removeAttribute('src');
      $$('source',v).forEach(function(s){s.removeAttribute('src')});}
  });
  var vids=$$('video[data-bg],video[data-lazy]');
  /* every video plays automatically (muted, looping) while on screen and pauses when it scrolls away.
     If a visitor pauses one themselves, it stays paused until they press play. */
  vids.forEach(function(v){
    v.muted=true;v.loop=true;v.setAttribute('playsinline','');
    v.addEventListener('pause',function(){if(!v._auto)v._held=true});
    v.addEventListener('play',function(){v._held=false});
  });
  function tryPlay(v){var p=v.play();if(p&&p.catch)p.catch(function(){})}
  if('IntersectionObserver' in window){
    var vo=new IntersectionObserver(function(es){
      es.forEach(function(e){
        var v=e.target;
        if(e.isIntersecting){
          if(!reduce&&!saveData&&!v._held)tryPlay(v);
        }else{v._auto=true;v.pause();v._auto=false}
      });
    },{threshold:.25});
    vids.forEach(function(v){vo.observe(v)});
  }
  /* sound toggle */
  $$('[data-sound]').forEach(function(b){
    var v=document.getElementById(b.getAttribute('data-sound'));if(!v)return;
    b.addEventListener('click',function(){
      v.muted=!v.muted;
      b.textContent=v.muted?'Turn sound on':'Turn sound off';
      b.setAttribute('aria-pressed',String(!v.muted));
      if(!v.muted){var p=v.play();if(p&&p.catch)p.catch(function(){})}
    });
  });

  /* tabs */
  $$('[data-tabs]').forEach(function(box){
    var tabs=$$('[role=tab]',box),panels=$$('[role=tabpanel]',box);
    function sel(t,focus){
      tabs.forEach(function(x,i){
        var on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;
        panels[i].hidden=!on;
      });
      if(focus)t.focus();
      t.scrollIntoView({block:'nearest',inline:'center',behavior:reduce?'auto':'smooth'});
    }
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){sel(t)});
      t.addEventListener('keydown',function(e){
        var n=null;
        if(e.key==='ArrowRight')n=tabs[(i+1)%tabs.length];
        if(e.key==='ArrowLeft')n=tabs[(i-1+tabs.length)%tabs.length];
        if(n){e.preventDefault();sel(n,true)}
      });
    });
  });

  /* WhatsApp quote forms */
  $$('form.q').forEach(function(f){
    var a=$('[data-send]',f);
    function upd(){
      var g=function(n){var el=f.elements[n];return el?(el.value||'-'):'-'};
      var t='Hello Hood Concretes, I would like a quote.'+
        '\nName: '+g('nm')+'\nProduct / service: '+g('pr')+'\nQuantity / project: '+g('qt');
      a.href='https://wa.me/'+(f.elements.to?f.elements.to.value:'256753770969')+'?text='+encodeURIComponent(t);
    }
    f.addEventListener('input',upd);f.addEventListener('submit',function(e){e.preventDefault()});upd();
    var pre=new URLSearchParams(location.search).get('product');
    if(pre&&f.elements.pr){Array.prototype.forEach.call(f.elements.pr.options,function(o){if(o.text.toLowerCase().indexOf(pre.toLowerCase())>-1)o.selected=true});upd()}
  });

  /* ===== Products page: size explorer ===== */
  var SIZES={
    '4':{mm:'100 mm',label:'4 inch',weightH:'Lightest',use:{
      hollow:{role:'Partition & light-duty walls',list:[
        'Internal partition walls that carry no roof or floor load',
        'Low garden walls, planter walls and small fences',
        'Infill panels between columns in framed buildings',
        'Stores, kitchens-out-back, shower and latrine screens']},
      solid:{role:'Thin, tough partitions',list:[
        'Thin partitions that need to be sturdier or quieter',
        'Small walls, planter beds and garden edging',
        'Short gate or meter-box walls',
        'Filling small openings neatly and strongly']}}},
    '6':{mm:'150 mm',label:'6 inch',weightH:'Medium',use:{
      hollow:{role:'Standard external walls',list:[
        'External walls of single-storey homes, shops and stores',
        'Boundary and compound walls (with columns and a ring beam)',
        'Rental units, hostels and outbuildings',
        'Internal walls that carry some load']},
      solid:{role:'Strong walls & bases',list:[
        'Boundary walls that must be extra secure',
        'Wall bases up to damp-proof course (DPC) level',
        'Water tank stands and small plinths',
        'Walls that take knocks, such as around yards and gates']}}},
    '8':{mm:'200 mm',label:'8 inch',weightH:'Heaviest',use:{
      hollow:{role:'Load-bearing & tall walls',list:[
        'Load-bearing walls of storeyed buildings (as per your engineer)',
        'Commercial, warehouse and perimeter walls',
        'Tall walls reinforced and filled in the cores',
        'Foundation walls above the footing, with steel']},
      solid:{role:'Foundations & retaining',list:[
        'Foundation walls and work below ground level',
        'Retaining walls that hold back soil',
        'Septic tanks, soak pits and basements',
        'Anywhere a heavy, solid, long-lasting mass is needed']}}}
  };
  var box=$('#sizebox');
  if(box){
    var size='6',kind='hollow';
    var viz=$('#viz'),out={role:$('#o-role'),list:$('#o-list'),th:$('#o-th'),sz:$('#o-sz'),kd:$('#o-kd'),w:$('#o-w'),cap:$('#o-cap')};
    var sizeBtns=$$('#sizeseg button'),kindBtns=$$('#kindseg button');
    function drawViz(){
      var t={'4':100,'6':150,'8':200}[size];            /* thickness (mm) */
      var sc=1.1, W=t*sc, H=200*sc, ox=(300-W)/2, oy=20;
      var s='<svg viewBox="0 0 300 260" role="img" aria-label="End view of a '+SIZES[size].label+' '+kind+' block">';
      s+='<rect x="'+ox+'" y="'+oy+'" width="'+W+'" height="'+H+'" rx="4" fill="#9AA5B1" stroke="#082F5E" stroke-width="4"/>';
      if(kind==='hollow'){
        var pad=W*.16, cw=(W-pad*3)/2, ch=H-pad*2;
        s+='<rect x="'+(ox+pad)+'" y="'+(oy+pad)+'" width="'+cw+'" height="'+ch+'" rx="3" fill="#EEF1F4" stroke="#082F5E" stroke-width="3"/>';
        s+='<rect x="'+(ox+pad*2+cw)+'" y="'+(oy+pad)+'" width="'+cw+'" height="'+ch+'" rx="3" fill="#EEF1F4" stroke="#082F5E" stroke-width="3"/>';
      }else{
        for(var i=0;i<26;i++){s+='<circle cx="'+(ox+10+Math.random()*(W-20))+'" cy="'+(oy+10+Math.random()*(H-20))+'" r="'+(1.5+Math.random()*2)+'" fill="#7C8794" opacity=".7"/>'}
      }
      s+='<line x1="'+ox+'" y1="'+(oy+H+22)+'" x2="'+(ox+W)+'" y2="'+(oy+H+22)+'" stroke="#FFC400" stroke-width="5"/>';
      s+='<text x="150" y="'+(oy+H+48)+'" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="26" fill="#082F5E">'+SIZES[size].label.toUpperCase()+' · '+SIZES[size].mm+'</text></svg>';
      viz.innerHTML=s;
    }
    function render(){
      var d=SIZES[size],u=d.use[kind];
      drawViz();
      out.role.textContent=u.role;
      out.list.innerHTML=u.list.map(function(x){return '<li>'+x+'</li>'}).join('');
      out.th.textContent=d.mm;out.sz.textContent=d.label;
      out.kd.textContent=kind==='hollow'?'Hollow':'Solid';
      out.w.textContent=kind==='hollow'?d.weightH+' · lighter to lay':d.weightH+' · densest, strongest';
      out.cap.textContent='Typical '+d.label+' '+kind+' block — thickness '+d.mm;
      sizeBtns.forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.size===size))});
      kindBtns.forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.kind===kind))});
      var q=$('#size-quote');if(q)q.href='contact.html?product='+encodeURIComponent(d.label+' '+kind)+'#quote';
    }
    sizeBtns.forEach(function(b){b.addEventListener('click',function(){size=b.dataset.size;render()})});
    kindBtns.forEach(function(b){b.addEventListener('click',function(){kind=b.dataset.kind;render()})});
    var h=location.hash.match(/^#size-(4|6|8)$/);if(h)size=h[1];
    render();
  }

  /* house diagram zones */
  var house=$('#house');
  if(house){
    var zones=$$('.zone',house),btns=$$('.zbtn');
    function pick(id){
      zones.forEach(function(z){z.classList.toggle('dim',!!id&&z.dataset.z!==id)});
      btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.z===id))});
    }
    var cur=null;
    function tog(id){cur=(cur===id)?null:id;pick(cur)}
    zones.forEach(function(z){
      z.addEventListener('click',function(){tog(z.dataset.z)});
      z.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(z.dataset.z)}});
    });
    btns.forEach(function(b){b.addEventListener('click',function(){tog(b.dataset.z)})});
  }

  /* gallery filter */
  var fb=$$('[data-filter]');
  if(fb.length){
    fb.forEach(function(b){b.addEventListener('click',function(){
      fb.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
      var f=b.dataset.filter;
      $$('.gal [data-cat]').forEach(function(el){el.hidden=!(f==='all'||el.dataset.cat.split(' ').indexOf(f)>-1)});
    })});
  }
})();
