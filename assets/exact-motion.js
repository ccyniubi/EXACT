// EXACT chapter transitions. The page and its fragment links work without this script.
(() => {
  if (!window.Path2D || !window.IntersectionObserver || !window.ResizeObserver ||
      !Element.prototype.animate || !document.createElement('canvas').getContext('2d')) return;

  // Local coordinates from identity/EXACT-icon.svg, also available when opened offline.
  const markGeometry = {
    paths: [
      'M143 57 C101 38 59 52 34 94 C16 123 6 158 24 184 C40 207 77 212 100 194 C121 178 119 149 103 136 C85 121 56 129 53 151 C50 168 66 183 81 176 C96 169 91 152 80 151 C75 151 72 152 69 155 C73 144 89 143 97 154 C106 167 94 185 77 187 C52 191 32 169 42 143 C50 121 72 113 94 121 C115 129 132 153 168 153 C190 153 203 146 211 135 C185 143 165 137 154 123 C152 120 155 117 158 120 C173 134 201 135 221 124 C230 119 230 111 223 100 L187 40 C176 20 161 23 143 57Z',
      'M36 90.756 C43.688 78.716 52.836 69.159 63 62.216 C64 81 70 96 82 109 Q58 109 43 126 Q31 114 36 90.756Z',
      'M70 57.932 C79.087 52.991 88.848 49.993 99 49.021 C93 69 102 95 117 119 Q101 111 90 110 Q71 89 70 57.932Z',
      'M107 48.675 C116.794 48.758 126.873 50.68 137 54.509 Q120 92 144 135 Q134 131 127 126 Q99 84 107 48.675Z'
    ],
    circles: [[175,78,24.5], [180,79,15.5], [185.5,73,5.3], [20,92,5.1], [34,71,6.5], [54,53,7.3]]
  };
  const root = document.documentElement;
  const header = document.querySelector('.masthead');
  let current = null;
  const { PI, cos, sin, sqrt, min, max, abs } = Math;
  const tau = PI * 2;
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = (x,a,b) => {
    const t = min(1,max(0,(x-a)/(b-a)));
    return t*t*(3-2*t);
  };
  const gradient = (ctx,y0,y1,colors) => {
    const fill = ctx.createLinearGradient(75,y0,120,y1);
    colors.forEach((c,i) => fill.addColorStop(i/(colors.length-1),c));
    return fill;
  };
  const dot = (ctx,x,y,r,color,alpha=1) => {
    if (r<=0 || alpha<=0) return;
    ctx.globalAlpha = min(1,alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  };
  function ring(ctx,x,y,r,color,alpha,width=1) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.stroke();
  }
  const brand = ['#147ad9','#05b7ac','#ff8c30'];
  const tones = ['#098d9b','#7657b8','#e37028'];
  const info = {
    film:       ['01','Film',       '#145ebe',['#43d9ff','#1886ed','#2249ba']],
    motivation: ['02','Motivation', '#007973',['#42e1bd','#09aea9','#075986']],
    method:     ['03','Method',     '#65459e',['#8bc3ff','#7159c1','#393481']],
    results:    ['04','Results',    '#b4551a',['#ffcb49','#ff8629','#cb4123']],
    analysis:   ['05','Analysis',   '#086992',['#37dedc','#0588c8','#1a3496']],
    top:        ['00','EXACT',      '#116fac',['#1acad9','#0479d6','#153c98']]
  };
  const paths = markGeometry.paths.map(d => new Path2D(d));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const body = document.body;
  const nav = document.querySelector('.navlinks');
  const enabled = () => !reduced.matches && !body.classList.contains('ambient-paused');
  const dataRows = [...document.querySelectorAll('#online tbody tr')];
  // Paired series: the original frozen and EXACT ViT-Base scores, in table order.
  const scores = dataRows.map(row => [Number(row.cells[1].textContent),Number(row.cells[2].textContent)]);
  function randomSource(seed) {
    return () => (seed=seed*16807%2147483647)/2147483647;
  }
  // Generate destinations for one set of moving samples. All geometry uses a 336-unit height.
  function destinations(id,compact) {
    const random = randomSource(390);
    const points = [];
    function put(x,y,color,r=2.8,alpha=1) {
      points.push({x,y,color,r,alpha, u:random(), v:random(), z:random(), t:random()});
    }
    if (id==='film') {
      for (let i=0;i<92;i++) {
        const a=i/92*tau;
        put(cos(a)*96,sin(a)*96, i<40?'#139edc':'#2366de',2.3+.85*sin(a*2));
      }
      for (let j=0;j<=12;j++) {
        for (let i=-j;i<=j;i+=2) put(59-8*j,i*5.15, j<6?'#1487e6':'#0a64d5',3.25);
      }
    } else if (id==='motivation') {
      // A small observed subset in a much larger space of possibilities.
      const picked = new Set([6,18,23,25,31,39,44,46,53,58,62,67,71,83,88,95]);
      for(let i=0;i<100;i++){
        const x=(i%10-4.5)*21,y=(Math.floor(i/10)-4.5)*21;
        put(x,y,picked.has(i)?brand[i%3]:'#c4d5e2',picked.has(i)?6.3:3.6);
      }
    } else if (id==='method') {
      for(let group=0;group<3;group++) {
        const [x,y]=centres[group];
        for(let i=0;i<74;i++) {
          const theta=i*2.4+random()*.42;
          const radius=22+sqrt(i/74)*(26+random()*16);
          put(x+radius*cos(theta),y+radius*sin(theta),tones[group],1.75+random()*2.05,1-i/105);
        }
      }
    } else if (id==='results') {
      scores.forEach((values,index)=>values.forEach((value,s)=>{
        for(let j=0;j<17;j++){
          put((index-3)*36+(s?7:-7),92-j*value*.127,s?'#f2812d':'#317bca',s?4.35:3.35,s?1:.58);
        }
      }));
    } else if (id==='analysis') {
      for(let i=0;i<8;i++) for(let j=0;j<8;j++) {
        const radius=30+j*10.5;
        const n=2+Math.floor(j*.7);
        for(let k=0;k<n;k++){
          const theta=(i+(k+.5)/n)*tau/8;
          put(cos(theta)*radius,sin(theta)*radius,[brand[0],brand[1],'#78b6de',brand[2]][i%4],3,.4+j*.082);
        }
      }
    } else {
      // A final point cloud follows the original spiral tail and head.
      const pad=document.createElement('canvas');
      pad.width=pad.height=240;
      const mask=pad.getContext('2d');
      for(let y=22;y<210;y+=6) for(let x=10;x<232;x+=6) {
        if(!mask.isPointInPath(paths[0],x,y) || Math.hypot(x-175,y-78)<23)continue;
        put(x-120,y-116,mask.isPointInPath(paths[3],x,y)?brand[2]:
          mask.isPointInPath(paths[2],x,y)?brand[1]:brand[0],2.6);
      }
      put(60,-37,'#123362',14);
      put(65,-42,'#ffffff',4);
    }
    return compact && points.length>240 ? points.filter((_,i)=>i%2===0) : points;
  }
  const centres = [[-77,45],[0,-71],[77,45]];
  function mascot(ctx,id,t,x,y,size,catchX) {
    const grab=smooth(t,.16,.285)-smooth(t,.305,.416);
    const impact=smooth(t,.37,.44)-smooth(t,.44,.56);
    const colorChange=smooth(t,.36,.54);
    const tone=info[id][3];
    const uv=catchX-x;
    const mouthX=99*size, mouthY=15*size;
    const endX=mix(mouthX,uv,grab);
    const endY=mix(mouthY,-45,grab);
    const sampleX=t<.285?uv+44*(1-smooth(t,.02,.285)):endX;
    const sampleY=t<.285?-45+42*(1-smooth(t,.01,.285)):endY;
    ctx.save();
    ctx.translate(x,y);
    if(grab>.004){
      ctx.globalAlpha=1;
      ctx.strokeStyle='#eb6855';
      ctx.lineWidth=5.5*size;
      ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(mouthX,mouthY);
      ctx.quadraticCurveTo((mouthX+endX)/2,endY+23*grab,endX,endY);
      ctx.stroke();
      dot(ctx,endX,endY,6.5*size,'#f5805f');
    }
    const sampleSize=1-smooth(t,.36,.417);
    if(sampleSize>0) {
      const halo=smooth(t,.255,.41);
      ring(ctx,sampleX,sampleY,12+halo*25,tone[1],.55*(1-halo),1.4);
      dot(ctx,sampleX,sampleY,9*sampleSize,tone[1]);
      dot(ctx,sampleX-2.8,sampleY-3.3,2.4*sampleSize,'#fff',.83);
    }
    ctx.scale(size,size);
    ctx.rotate(-.047*grab+.035*impact);
    ctx.scale(1-.06*impact,1+.075*impact);
    ctx.translate(-120,-116);
    const paints=[info.top[3],['#25daf0','#168ef1','#2756db'],['#20dfbd','#00ac90'],['#ffbe27','#ff7829']];
    ctx.globalAlpha=1;
    for (let i=0;i<paths.length;i++) {
      ctx.fillStyle=gradient(ctx,35,i===0?200:139,paints[i]);
      ctx.fill(paths[i]);
      if(i===0 && colorChange>0) {
        ctx.globalAlpha=colorChange;
        ctx.fillStyle=gradient(ctx,35,201,tone);ctx.fill(paths[i]);
        ctx.globalAlpha=1;
      }
    }
    // Track the sample and blink just after contact.
    const blink=smooth(t,.391,.425)-smooth(t,.425,.467);
    ctx.save();
    ctx.translate(175,78);ctx.scale(1,1-.91*blink);
    dot(ctx,0,0,24.5,'#fff');
    dot(ctx,5+grab*2,1-grab*4,15.5,'#082552');
    dot(ctx,10+grab*2,-5-grab*4,5.3,'#fff');
    ctx.restore();
    markGeometry.circles.slice(3).forEach(([cx,cy,r],i)=>{
      const pulse=smooth(t,.41+i*.028,.52+i*.028)-smooth(t,.52+i*.028,.7+i*.028);
      dot(ctx,cx-pulse*5,cy-pulse*6,r+2*pulse,[brand[0],brand[1],brand[2]][i]);
    });
    ctx.restore();
  }

  function makeStage(canvas, id, ribbon=false) {
    const ctx = canvas.getContext('2d');
    const bounds=canvas.getBoundingClientRect();
    const w=336*bounds.width/max(1,bounds.height);
    const ratio=min(2, max(devicePixelRatio || 1, 1.4));
    canvas.width=Math.round(bounds.width*ratio);
    canvas.height=Math.round(bounds.height*ratio);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/336,0,0);
    const extent=ribbon ? min(2440,w) : w;
    const left=(w-extent)/2;
    const mascotX=left+extent*.216;
    const figureX=left+extent*.765;
    const mascotSize=ribbon ? 1.38 : (extent<750 ? .9 : 1.04);
    const start=mascotX+119*mascotSize;
    const dx=figureX-start;
    const catchX=start+min(88,dx*.30);
    const target=destinations(id,ribbon);
    const palette=id==='method'?tones:brand;
    function draw(t) {
      ctx.clearRect(0,0,w,336);
      const settle=smooth(t,.28,.74);
      const wave=sin(PI*t);
      // Faint filaments connect the observed samples to their cloudy or ordered destination.
      ctx.save();
      ctx.translate(0,165);
      for (let j=0;j<13;j++) {
        const a=j/12,off=(a-.5)*150;
        ctx.lineWidth=ribbon?2.7:1.05;
        ctx.strokeStyle=palette[Math.floor(j/5)];
        ctx.globalAlpha=(.13+.14*wave)*(1-.53*settle);
        ctx.beginPath();
        ctx.moveTo(start-20,14);
        ctx.bezierCurveTo(start+dx*.22,off*1.5+sin(4*t)*27,
          figureX-dx*.46, -off*1.8-42*cos(t*5+a*3),figureX+20,off);
        ctx.stroke();
      }
      // An impulse passes through the stream after the catch.
      for(let j=0;j<53;j++) {
        const u=(j*.61803+t*.52)%1;
        const q=sin(PI*u);
        const color=palette[j%3];
        const x=mix(start+5,figureX-34,u);
        const y=(1-u)*12+q*(sin(u*tau+t*4+j*2.9)*46+sin(u*6+t*4)*14);
        const impulse=max(0,1-abs(u-(t-.35)*3.5)*6);
        dot(ctx,x,y,(1.8+j%4*.7+impulse*2)*(ribbon?1.65:1),color,
          (.49+.48*impulse)*q*(1-.73*settle));
      }
      ctx.save();
      if(ribbon) {
        ctx.translate(figureX,0);ctx.scale(1.27,1.27);ctx.translate(-figureX,0);
      }
      for(const p of target) {
        const s=smooth(t,.235+p.t*.21,.57+p.v*.16);
        const theta=p.z*tau+t*1.6;
        const axis=figureX-15+(p.u-.65)*min(330,dx*1.35);
        const x0=axis+24*cos(theta);
        const y0=(p.v-.5)*210+22*sin(theta);
        const x=mix(x0,figureX+p.x,s)+35*sin(PI*s)*cos(theta);
        const y=mix(y0,p.y,s)+38*sin(PI*s)*sin(theta);
        const col=s>.47?p.color:palette[Math.floor(3*p.z)];
        const r=mix(1.1+2.7*p.z,p.r,s)*(ribbon?1.15:1);
        dot(ctx,x,y,r,col,mix(.2+.69*p.u,p.alpha,s));
      }
      const finish=smooth(t,.53,.725);
      if(id==='method' && finish>0) {
        centres.forEach(([x,y],i)=>{
          const fx=figureX+x;
          const c=tones[i];
          const pulse=smooth(t,.55+i*.017,.81+i*.017);
          ring(ctx,fx,y,24+pulse*46,c,(1-pulse)*.68,1.6);
          ring(ctx,fx,y,65,c,.22*finish,1.2);
          dot(ctx,fx,y,18.8*finish,'#fff');
          dot(ctx,fx,y,15.8*finish,c);
          if(!ribbon && finish>.5) {
            ctx.font='600 16px InterVariable, Arial';
            ctx.textAlign='center';ctx.textBaseline='middle';
            ctx.fillStyle='white';ctx.globalAlpha=finish;
            ctx.fillText('ABC'[i],fx,y+1);
          }
        });
      }
      if(id==='motivation' && finish>0) ring(ctx,figureX+(.5*21),.5*21,14,brand[0],finish*.6,1.8);
      if(id==='analysis' && finish>0) {
        ring(ctx,figureX,0,115,brand[0],finish*.25);
        dot(ctx,figureX,0,12,'#0669a5',finish);
      }
      ctx.restore();
      ctx.restore();
      mascot(ctx,id,t,mascotX,165+3*cos(t*tau),mascotSize,catchX);
    }
    return draw;
  }

  const overlay=document.createElement('div');
  overlay.className='exact-interlude';
  overlay.hidden=true;
  overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML='<div class="exact-scene"><canvas></canvas><div class="exact-caption"><small></small><span></span></div></div>';
  body.append(overlay);
  if (getComputedStyle(overlay).position !== 'fixed') {
    overlay.remove();
    return;
  }
  body.classList.add('exact-story');
  const canvas=overlay.querySelector('canvas');
  const caption=overlay.querySelector('.exact-caption');
  const scene=overlay.querySelector('.exact-scene');

  // Follow the section selection already calculated by site.js.
  const line = document.createElement('span');
  line.className = 'chapter-line';
  line.setAttribute('aria-hidden', 'true');
  nav.append(line);
  nav.classList.add('has-line');
  function placeLine() {
    const link = nav.querySelector('a[aria-current]');
    body.style.setProperty('--chapter-ink', info[link?.hash.slice(1) || 'top'][2]);
    line.style.opacity = link ? '1' : '0';
    if (link) {
      line.style.width = link.offsetWidth + 'px';
      line.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    }
  }
  new MutationObserver(placeLine).observe(nav, {
    attributes: true, attributeFilter: ['aria-current'], subtree: true
  });
  new ResizeObserver(placeLine).observe(nav);
  document.fonts.ready.then(placeLine);
  placeLine();

  function transition(section,navigate,distance) {
    const id=info[section.id]?section.id:'top';
    const [num,name,ink]=info[id];
    overlay.hidden=false;
    overlay.style.setProperty('--sample-ink',ink);
    caption.querySelector('small').textContent=id==='top'?'EXACT':'CHAPTER  '+num;
    caption.querySelector('span').textContent=id==='top'?'Test-Time Adaptation':name;
    const render=makeStage(canvas,id);
    const duration=id==='method'?1640:1350;
    const clock=overlay.animate([
      {opacity:0}, {opacity:1,offset:.14}, {opacity:1,offset:.81}, {opacity:0}
    ],{duration, fill:'both'});
    let frame=0, moved=false, done=false, resolve;
    const finished=new Promise(r=>{resolve=r;});
    function commit(){
      if(!moved){moved=true;navigate();}
    }
    function finish(){
      if(done)return;
      done=true;
      cancelAnimationFrame(frame);
      commit();
      overlay.hidden=true;
      clock.cancel();
      resolve();
    }
    function tick(){
      if(done)return;
      const t=min(1,(clock.currentTime||0)/duration);
      if(t>=.17)commit();
      const d=distance<0?-1:1;
      const shift=d*(35*(1-smooth(t,0,.31))-48*smooth(t,.72,1));
      scene.style.transform='translateY('+shift+'px)';
      caption.style.opacity=smooth(t,.06,.27);
      render(t);
      frame=requestAnimationFrame(tick);
    }
    clock.onfinish=finish;
    clock.oncancel=finish;
    tick();
    return {finished, skipTransition:finish};
  }

  // Small editions of the same animation use the existing white space above headings.
  // They are removed after playback and never resize a section or control the scroll position.
  const ribbons=new Map();
  function playRibbon(head) {
    const id=head.closest('section').id;
    if(!info[id] || ribbons.has(head))return;
    const strip=document.createElement('canvas');
    strip.className='exact-ribbon';
    strip.setAttribute('aria-hidden','true');
    head.append(strip);
    const draw=makeStage(strip,id,true);
    const start=performance.now();
    let frame;
    function stop(){
      cancelAnimationFrame(frame);
      strip.remove();
      ribbons.delete(head);
    }
    function render(time) {
      const t=min(1,(time-start)/2150);
      if(t>=1) {stop();return;}
      strip.style.opacity=smooth(t,0,.12)*(1-smooth(t,.82,1));
      draw(t);
      frame=requestAnimationFrame(render);
    }
    ribbons.set(head,stop);
    frame=requestAnimationFrame(render);
  }
  function stopScroll() { ribbons.forEach(stop=>stop()); }
  const known=new WeakSet();
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      const head=entry.target;
      const first=!known.has(head);
      known.add(head);
      if(!entry.isIntersecting){
        ribbons.get(head)?.();
        continue;
      }
      if(first || current || !enabled()) continue;
      playRibbon(head);
    }
  },{rootMargin:'-80px 0px -10% 0px'});
  document.querySelectorAll('main > .section .section-head').forEach(h=>observer.observe(h));

  // Animate visible groups, never hide the document while waiting for JS.
  const running = new Map();
  const seen = new WeakSet();
  const reveals = new IntersectionObserver(entries => {
    const edge = header.offsetHeight;
    let order = 0;
    for (const entry of entries) {
      const el = entry.target;
      const initial = !seen.has(el);
      seen.add(el);
      // The entrance transform itself can briefly push a group outside the observer.
      if (!entry.isIntersecting || running.has(el)) continue;
      if (initial || current || !enabled() || el.matches(':focus-within')) continue;
      // Only animate at the edges. A deep link or history jump should be readable immediately.
      const rect = entry.boundingClientRect;
      const down = rect.top > innerHeight * .64;
      if (!down && rect.bottom > edge + innerHeight * .32) continue;
      const direction = down ? 1 : -1;
      const amount = Math.min(38, innerHeight * .045);
      const delay = Math.min(order++, 3) * 55;
      const animation = el.animate([
        {opacity: .1, transform: 'translateY(' + direction * amount + 'px)'},
        {opacity: 1, transform: 'translateY(0)'}
      ], {duration: 610, delay, easing: 'cubic-bezier(.18,.75,.24,1)', fill: 'backwards'});
      running.set(el, animation);
      animation.onfinish = animation.oncancel = () => {
        if (running.get(el) === animation) running.delete(el);
      };
    }
  }, {rootMargin: '-64px 0px -12px 0px'});
  document.querySelectorAll([
    '.hero', '.metrics', '.section-head', '.cinema', '.mot-panels figure',
    '#demo-lab', '.instrument', '.setup', '.results-head', '.table-panel',
    '.evidence-panels figure', '#class-imbalance', '.paper-band'
  ].join(',')).forEach(el => reveals.observe(el));

  function clearReveals() {
    running.forEach(animation => animation.cancel());
    running.clear();
  }
  function stop() {
    current?.skipTransition();
    stopScroll();
    clearReveals();
  }
  reduced.addEventListener('change', stop);
  document.getElementById('motion')?.addEventListener('click', stop);
  document.addEventListener('focusin', e => {
    for (const [el, anim] of running) if (el.contains(e.target)) anim.cancel();
  });

  window.addEventListener('pagehide',stop);
  // Mobile address bars change the height on scroll. Rebuild only on width changes.
  let lastWidth=innerWidth;
  window.addEventListener('resize',()=>{
    if(lastWidth!==innerWidth)stop();
    lastWidth=innerWidth;
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});

  // If a reader takes over during a transition, immediately reveal the live page.
  for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(event, () => current?.skipTransition(), {passive: true});
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey ||
        event.shiftKey || event.ctrlKey || !enabled()) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const hash = link.hash;
    const section = document.getElementById(hash.slice(1));
    if (!section || !Object.hasOwn(info,section.id)) return;
    const inset = parseFloat(getComputedStyle(root).scrollPaddingTop) +
      parseFloat(getComputedStyle(section).scrollMarginTop);
    const distance = hash === '#top' ? -scrollY : section.getBoundingClientRect().top - inset;
    const replay = Math.abs(distance) < 3;
    if (Math.abs(distance) < 72 && !replay) return;

    event.preventDefault();
    stop();
    root.classList.add('chapter-jump');
    const navigate = () => {
      if (replay) return;
      // Delegate URL, focus order and Back/Forward to normal fragment navigation.
      if (location.hash !== hash) location.hash = hash;
      section.scrollIntoView({behavior: 'instant', block: 'start'});
      if (typeof updateChapter === 'function') updateChapter();
      placeLine();
    };
    const change = transition(section, navigate, distance);
    current = change;
    change.finished.then(() => {
      if (current !== change) return;
      current = null;
      root.classList.remove('chapter-jump');
    });
  });
})();
