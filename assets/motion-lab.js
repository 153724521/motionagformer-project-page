(() => {
  'use strict';
  const root = document.getElementById('motion-lab');
  const clip = window.HERO_MOTION;
  if (!root || !clip || clip.joints !== 17 || clip.frames !== 122) return;

  const get = id => root.querySelector('#ml-' + id);
  const canvas = get('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const parents = [-1,0,1,2,0,4,5,0,7,8,9,8,11,12,8,14,15];
  const colors = ['#55ddcc', '#ffb365'];
  const questions = [60,36,50,26,90,44];
  // Match the existing reproduction panel. These are aggregate evaluation
  // measurements. None of them is computed from the example on the canvas.
  const jitter = [
    { sigma: 0,      p1: 38.490, acc: 0.9955 },
    { sigma: 0.0025, p1: 38.753, acc: 1.1199 },
    { sigma: 0.005,  p1: 39.713, acc: 1.6371 },
    { sigma: 0.010,  p1: 45.040, acc: 5.0436 },
    { sigma: 0.020,  p1: 68.264, acc: 20.0394 }
  ];
  const frameCount = clip.frames;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let mode = 'depth', round = 0, guess = '', trace = 'wrists';
  let frame = questions[0], angle = 90, level = 2;
  let playing = false, playId = 0, turnId = 0;
  let width, height, scale;

  // Use a reproducible Gaussian sample for the illustration. Each noise
  // setting rescales the same offsets so the comparison stays meaningful.
  let seed = 419;
  function uniform() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  }
  const offsets = clip.k2d.map(() =>
    Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform()));
  const ankleIds = () => [0,2,5].includes(round) ? [3,6] : [6,3];
  const is3D = () => mode === 'trails' || (mode === 'depth' && !!guess);
  const depth = j => clip.k3d[frame * 51 + j * 3 + 2];

  function project(sample, j, noise = 0) {
    const i = sample * 17 + j;
    let x, y, z = 0;
    if (is3D()) {
      const dx = clip.k3d[3*i] - clip.k3d[sample*51];
      const dz = clip.k3d[3*i+2];
      const a = angle * Math.PI / 180;
      x = dx * Math.cos(a) + dz * Math.sin(a);
      y = clip.k3d[3*i+1] - clip.k3d[sample*51+1] - 190;
      z = dz * Math.cos(a) - dx * Math.sin(a);
    } else {
      // hero-motion.js stores normalized coordinates multiplied by 1000.
      x = clip.k2d[2*i] - clip.k2d[sample*34] + offsets[2*i] * noise * 1000;
      y = clip.k2d[2*i+1] + offsets[2*i+1] * noise * 1000;
    }
    return {x:width/2 + x*scale, y:height*.475 + (y+145)*scale, z};
  }
  function line(a,b,color,size,dashed=false) {
    ctx.beginPath();
    ctx.moveTo(a.x,a.y);
    ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=color;
    ctx.lineWidth=size;
    ctx.setLineDash(dashed ? [3,4] : []);
    ctx.stroke();
  }
  function dot(p,r,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(p.x,p.y,r,0,2*Math.PI);
    ctx.fill();
  }
  function label(p,text,color,size=12) {
    ctx.fillStyle=color;
    ctx.font='600 ' + size + 'px system-ui, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(text,p.x,p.y);
  }
  function backdrop() {
    ctx.clearRect(0,0,width,height);
    ctx.lineCap='round';
    for(let x=width/2%24;x<width;x+=24) {
      for(let y=18;y<height*.9;y+=24) dot({x,y},.9,'#94b8df42');
    }
    if(!is3D()) return;
    for(let t=-5;t<=5;t++) {
      const x=width/2, y=height*.886, r=Math.min(width*.066,28);
      line({x:x+t*r*.7,y:y-14},{x:x+t*r*1.2,y:y+16},'#87abdd36',1);
      const extent=r*(4.75+.25*t);
      line({x:x-extent,y:y+3*t},{x:x+extent,y:y+3*t},'#87abdd36',1);
    }
  }
  function body(points, ink, weight, pair) {
    const order=points.map((_,j)=>j).sort((a,b)=>points[b].z-points[a].z);
    for(const j of order) {
      if(!j) continue;
      const group = j<=3 ? 3 : j<=6 ? 6 : j>=11 && j<=13 ? 13 : j>=14 ? 16 : -1;
      const index=pair.indexOf(group);
      line(points[parents[j]], points[j], colors[index] || ink, weight);
    }
    points.forEach((p,j)=>{
      dot(p,j===10 ? weight*1.95 : weight*1.17,'#112039');
      dot(p,j===10 ? weight*1.58 : weight*.81,colors[pair.indexOf(j)] || ink);
    });
  }
  function drawLabels(points,pair) {
    pair.forEach((j,k)=>{
      const p=points[j];
      const sign=p.x < points[pair[1-k]].x ? -1 : 1;
      const x=width/2 + sign*Math.min(width*.5-20,148);
      const y=Math.max(22,Math.min(height-38,p.y-16));
      line(p,{x,y},colors[k],1.6,true);
      dot(p,13,colors[k]+'33');
      dot(p,6,colors[k]);
      dot({x,y},15,colors[k]);
      label({x,y},k?'B':'A','#10213b',14);
    });
    if(guess && angle === 90) {
      label({x:width/2-69,y:height-12},'← Closer','#cad9ee');
      label({x:width/2+69,y:height-12},'Farther →','#cad9ee');
    }
  }
  function drawTrails(pair) {
    const start=Math.max(0,frame-23);
    for (let i=start;i<frame;i++) {
      ctx.globalAlpha=(24-frame+i)/24;
      pair.forEach((j,k)=>{
        const p=project(i,j);
        line(p,project(i+1,j),colors[k],3);
        if((frame-i)%4===0) dot(p,3.4,colors[k]);
      });
    }
    ctx.globalAlpha=1;
    pair.forEach((j,k)=>{
      const p=project(frame,j);
      dot(p,13,colors[k]+'33');
      dot(p,6,colors[k]);
    });
  }
  function paint() {
    backdrop();
    const pts=parents.map((_,j)=>project(frame,j));
    if(mode==='noise') {
      const noisy=parents.map((_,j)=>project(frame,j,jitter[level].sigma));
      body(pts,'#b8d6ff75',4,[]);
      pts.forEach((p,j)=>line(p,noisy[j],'#ffdfae99',1.3));
      body(noisy,level ? colors[1] : '#e3efff',3.5,[]);
      // Plot the two input tracks at the same scale and frame index.
      for(let i=Math.max(0,frame-23);i<frame;i++) {
        for(const n of [0,jitter[level].sigma]) {
          line(project(i,13,n),project(i+1,13,n),n ? '#ffb365' : '#9dbce9',1.7);
        }
      }
    } else if(mode==='trails') {
      const pair=trace==='wrists' ? [13,16] : [3,6];
      body(pts,'#cad9ed',4,pair);
      drawTrails(pair);
    } else {
      body(pts,'#dbe8ff',4.6,ankleIds());
      drawLabels(pts,ankleIds());
    }
  }
  function resize() {
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    if(!width || !height) return;
    const ratio=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    scale=Math.min(height/920,(width-38)/530);
    paint();
  }

  function updateDepth() {
    const [a,b]=ankleIds().map(depth);
    const closer=a<b?'A':'B';
    const current=frame===questions[round];
    get('question').textContent='Ankle ' + closer + ' is closer.';
    const feedback = !current ? 'Showing a different frame. ' :
      guess==='?' ? 'Depth revealed. ' : guess===closer ? 'Correct. ' : 'The other ankle is nearer. ';
    const feedbackText=feedback+'Rotate the 3D annotation to see how the gap between the ankles changes with your viewpoint.';
    if(get('feedback').textContent!==feedbackText) get('feedback').textContent=feedbackText;
    root.querySelectorAll('.ml-depth-track span').forEach((span,k)=>{
      span.style.left=100*((k?b:a)+38)/230+'%';
    });
  }
  function updateFrame() {
    get('frame').textContent='Sample ' + (frame+1) + ' / ' + frameCount;
    get('time').value=frame;
    get('time').setAttribute('aria-valuetext',(frame+1)+' of '+frameCount);
    if(mode==='depth' && guess) updateDepth();
    paint();
  }
  function updateAngle(value) {
    angle=value;
    get('angle').value=Math.round(angle);
    get('deg').textContent=Math.round(angle)+'°';
    paint();
  }
  function updateNoise() {
    const d=jitter[level];
    get('kind').textContent=level?'2D input + noise':'Clean 2D input';
    get('amount').textContent='σ = '+d.sigma.toFixed(level===1?4:3);
    get('sigma').setAttribute('aria-valuetext',get('amount').textContent);
    get('stats').innerHTML =
      '<div>Position error <b>'+d.p1.toFixed(2)+' mm</b><strong>'+(d.p1/jitter[0].p1).toFixed(2)+'×</strong></div>'+
      '<div>Accel. error <b>'+d.acc.toFixed(4)+' mm/s²</b><strong>'+(d.acc/jitter[0].acc).toFixed(2)+'×</strong></div>';
    paint();
  }
  function stop() {
    cancelAnimationFrame(playId);
    cancelAnimationFrame(turnId);
    playing=false;
    get('play').textContent='Play';
  }
  function start() {
    stop();
    playing=true;
    get('play').textContent='Pause';
    if(frame===frameCount-1) frame=0;
    const first=frame, t0=performance.now();
    const tick=now=>{
      const next=Math.min(frameCount-1,first+Math.floor(Math.max(0,now-t0)/65));
      if(frame!==next) { frame=next; updateFrame(); }
      if(frame===frameCount-1) stop();
      else playId=requestAnimationFrame(tick);
    };
    updateFrame();
    playId=requestAnimationFrame(tick);
  }
  function render() {
    const depthMode=mode==='depth', waiting=depthMode && !guess;
    for(const id of ['depth','trails','noise']) get(id).hidden=id!==mode;
    get('choices').hidden=!waiting;
    get('result').hidden=waiting;
    get('angle-control').hidden=!is3D();
    get('playback').hidden=waiting;
    get('prompt').hidden=!waiting;
    get('round').textContent='Pose '+(round+1)+' of '+questions.length;
    if(waiting) {
      get('question').textContent='Which ankle is closer to the camera?';
      get('choices').querySelector('p').textContent=round===0
        ? 'The ankles nearly overlap in the image. Look at the hips and knees for clues.'
        : 'Use the knees and hips as clues. Which ankle is in front?';
    }
    get('kind').textContent=mode==='noise'?(level?'2D input + noise':'Clean 2D input'):waiting?'2D detection':'3D ground truth';
    canvas.setAttribute('aria-label',waiting?'2D skeleton with ankles A and B. Choose the nearer ankle.':
      mode==='noise'?'2D joints with simulated Gaussian noise and a wrist path.':
      depthMode?'Ground-truth 3D pose with ankles A and B.':'3D paths of both '+trace+' relative to the pelvis.');
    updateFrame();
    if(is3D()) updateAngle(angle);
    if(mode==='noise') updateNoise();
  }
  // Keep the pose in view when mobile controls sit below the fold.
  function showStage() {
    const stage=root.querySelector('.ml-stage');
    const box=stage.getBoundingClientRect();
    if(box.top<80 || box.bottom>window.innerHeight)
      stage.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  }
  function reveal(choice) {
    stop();
    guess=choice;
    angle=reduce.matches?90:0;
    render();
    get('next').focus({preventScroll:true});
    showStage();
    if(reduce.matches) return;
    const t0=performance.now();
    function turn(now) {
      const k=Math.min(1,Math.max(0,(now-t0)/820));
      updateAngle(90*(1-(1-k)**3));
      if(k<1) turnId=requestAnimationFrame(turn);
    }
    turnId=requestAnimationFrame(turn);
  }
  function bindChoice(attr,handler) {
    const buttons=root.querySelectorAll('[data-'+attr+']');
    buttons.forEach(btn=>btn.addEventListener('click',()=>{
      buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
      handler(btn.dataset[attr]);
    }));
  }
  bindChoice('lab',chosen=>{
    if(chosen===mode) return;
    stop();
    mode=chosen;
    frame=mode==='depth'?questions[round]:mode==='trails'?49:41;
    angle=mode==='trails'?35:90;
    render();
  });
  bindChoice('trace',value=>{trace=value;render();});
  root.querySelectorAll('[data-ankle]').forEach(btn=>{
    btn.addEventListener('click',()=>reveal(btn.dataset.ankle));
  });
  get('show').addEventListener('click',()=>reveal('?'));
  get('next').addEventListener('click',()=>{
    stop();
    guess='';
    round=(round+1)%questions.length;
    frame=questions[round];
    render();
    root.querySelector('[data-ankle]').focus({preventScroll:true});
    showStage();
  });
  get('play').addEventListener('click',()=>playing?stop():start());
  get('time').addEventListener('input',e=>{stop();frame=+e.target.value;updateFrame();});
  get('angle').addEventListener('input',e=>{cancelAnimationFrame(turnId);updateAngle(+e.target.value);});
  get('sigma').addEventListener('input',e=>{level=+e.target.value;updateNoise();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting && playing) stop();
  }).observe(root);
  root.hidden=false;
  resize();
  render();
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
})();
