// The extension mark is a stencil for a field of actual type, not an image sequence.
(() => {
  const canvas = document.querySelector('#field');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.Path2D || !window.ResizeObserver) return;
  const art = canvas.parentElement;
  const emblem = art.querySelector('.emblem');
  const motion = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 800px)');
  const logo = new Path2D('M46 0a46 46 0 0 1 33.7 77.3L89 94.4a1.2 1.2 0 0 1-1.5 1.7l-17.9-10.6A46 46 0 1 1 46 0ZM23 74.1A32 32 0 0 0 37.5 81V62h14.3C80 62 80 22.5 52 22.5H31a8 8 0 0 0-8 8ZM37.5 49V35H51a7 7 0 0 1 0 14Z');
  const cache = document.createElement('canvas');
  const base = cache.getContext('2d');
  const fieldText = [
    'queue.add("Sketch out a story about the last light on Mars")  // wait for response',
    'prompt[02] = "Write a caption for each frame."    await chat.reply()    { delay: 30 }',
    'Study guide · "Walk me through the example."    chat.send(next)    / library / saved',
    'SELECT title, author FROM books    "Explain each step."    { status: "queued" }',
    'const ideas = ["research", "outline", "draft"]    + import.txt    > start(queue)',
    'Prompt: "Make a lesson plan for tomorrow"   / history   [01] => [02] => [03]',
    'QPrompter.run()    session.resume(tab)    "Condense this into three key points."',
    'for (const task of queue) { await send(task); await waitForReply() }    /// next()'
  ].join('    ');
  const tokens = '011001<>//+=:??[]{}*#%;QP<>$@01-';
  const chars = '0011{}()QP\\//<>+*#=';
  let cells = [], light, logoFont, w, h, scale, cx, cy, size, stepX, stepY;
  let frame, last = 0, elapsed = 0, inView = true, paused = reduced.matches;
  let pointer = null;

  function makeField() {
    const bounds = art.getBoundingClientRect();
    const mark = emblem.getBoundingClientRect();
    w = Math.round(bounds.width);
    h = Math.round(bounds.height);
    if (!w || !h) return;
    scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4400000 / (w * h)));
    light = document.documentElement.dataset.theme === 'light';
    for (const surface of [canvas, cache]) {
      surface.width = Math.round(w * scale);
      surface.height = Math.round(h * scale);
    }
    base.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    size = mark.width;
    cx = mark.left - bounds.left + size / 2;
    cy = mobile.matches ? document.querySelector('.intro').getBoundingClientRect().top - bounds.top
                         - size * .54 - 22 : mark.top - bounds.top + mark.height / 2;
    // Repeatable placement keeps the composition stable on font load and theme changes.
    let seed = 98;
    function random() {
      seed = seed * 16807 % 2147483647;
      return seed / 2147483647;
    }
    const fade = base.createLinearGradient(0, 0, mobile.matches ? 0 : w, mobile.matches ? h : 0);
    const colors = light ? '61,45,112' : '202,198,221';
    const alphas = mobile.matches ? [.10,.12,.08,.018,.005] : [.092,.066,.075,.115,.09];
    alphas.forEach((alpha,i) => fade.addColorStop(i / 4, 'rgba(' + colors + ',' + alpha + ')'));
    base.fillStyle = fade;
    base.font = '450 12px "JetBrains Mono", monospace';
    for (let y = 10; y < h; y += 17) {
      const offset = Math.floor(random() * fieldText.length);
      const row = fieldText.slice(offset) + '    ' + fieldText.slice(0, offset);
      base.globalAlpha = (.45 + random() * .55) * (y > h * .73 ? Math.max(0, (h-y) / (h*.27)) : 1);
      base.fillText(row.repeat(Math.ceil(w / (fieldText.length * 6))), -4, y);
    }
    base.globalAlpha = 1;

    const haze = base.createRadialGradient(cx,cy,0,cx,cy,size*.86);
    haze.addColorStop(0, light ? '#886cec0a' : '#454e8d18');
    haze.addColorStop(.56, light ? '#734ef309' : '#695dc617');
    haze.addColorStop(1, '#6b6dd000');
    base.fillStyle = haze;
    base.fillRect(0,0,w,h);

    const tint = base.createLinearGradient(cx-size*.48,cy-size*.27,cx+size*.48,cy+size*.2);
    const palette = light ? ['#007d96','#325db1','#6942c1','#a33aaa','#b62d72']
                          : ['#69f6f1','#7bcfff','#afa2ff','#da96ff','#ff96d3'];
    palette.forEach((color,i) => tint.addColorStop(i / 4,color));
    const fontSize = Math.max(8, Math.min(13, size / 32));
    stepX = fontSize * .61;
    stepY = fontSize * 1.08;
    logoFont = '800 ' + fontSize + 'px "JetBrains Mono", monospace';
    base.font = logoFont;
    base.textBaseline = 'middle';
    base.textAlign = 'center';
    base.fillStyle = tint;
    // Sample the vector in its local 96 x 100 space, independent of screen density.
    const unit = size / 96;
    const inside = (x,y) => ctx.isPointInPath(logo, x * scale, y * scale, 'evenodd');
    cells = [];
    for (let j = -28; j <= 28; j++) {
      const y = cy + j * stepY;
      for (let i = -59; i <= 59; i++) {
        const x = cx + i * stepX;
        const u = 46 + i * stepX / unit;
        const v = 48 + j * stepY / unit;
        const on = inside(u,v);
        const dist = Math.hypot(u-46,v-46);
        const outer = dist > 46 && dist < 78;
        const scatter = (mobile.matches ? y < cy + size * .55 : x > cx - size * .71) && outer && random() < .29 * Math.exp((46-dist) / 11);
        if (!on && !scatter) continue;
        const edge = on && (!inside(u-1.9,v) || !inside(u+1.9,v) || !inside(u,v-2) || !inside(u,v+2));
        const brightness = on ? (edge ? .98 : .57 + .43 * random()) : .1 + random() * .42;
        const char = random() < .42 ? tokens[Math.floor(random()*tokens.length)]
          : fieldText[(i + 59 + j * 113 + fieldText.length * 6) % fieldText.length].replace(/\s/, '·');
        base.globalAlpha = brightness;
        base.fillText(char, x, y);
        cells.push({x,y,phase:random()*50,lit:on, char});
      }
    }
    base.globalAlpha = 1;
    if (!light) {
      base.save();
      base.globalAlpha = .48;
      base.globalCompositeOperation = 'lighter';
      base.filter = 'blur(' + (5 * scale) + 'px)';
      const x = Math.max(0, cx - size * .75), y = Math.max(0,cy - size * .75);
      const width = Math.min(w-x,size*1.5), height = Math.min(h-y,size*1.5);
      base.drawImage(cache,x*scale,y*scale,width*scale,height*scale,x,y,width,height);
      base.restore();
    }
    ctx.font = logoFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    draw(elapsed);
    art.classList.add('ready');
  }

  function draw(time) {
    if (!w || !h) return;
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(cache,0,0,w,h);
    ctx.save();
    if (!light) ctx.globalCompositeOperation = 'lighter';
    // Short runs of adjacent characters flow across the mark like queued text.
    ctx.fillStyle = light ? '#24175f' : '#edefff';
    const wave = ((time / 6800 + .23) % 1) * 1.8 - .9;
    for (const cell of cells) {
      const {x,y,phase,lit,char} = cell;
      const pulse = Math.sin(phase + time * .0024);
      const beam = Math.abs((x - cx + (y - cy) * .34) / size - wave);
      const near = pointer ? Math.max(0, 1 - Math.hypot(x-pointer.x, y-pointer.y) / (size * .23)) : 0;
      const stripe = Math.abs(((time/2700 + y*.43) % 1) * 4 - 2 - (x-cx)/size);
      const intensity = Math.max(.65 - stripe*6, near*.77, .58 - beam * 5, (pulse-.88) * 2.4);
      if (intensity <= 0) continue;
      ctx.globalAlpha = (lit ? 1 : .75) * intensity;
      ctx.fillText(pulse > .97 ? chars[Math.floor(time/165 + phase) % chars.length] : char, x, y);
    }
    ctx.restore();
  }

  function tick(now) {
    if (now - last > 54) {
      elapsed += Math.min(100, now - last);
      last = now;
      draw(elapsed);
    }
    frame = requestAnimationFrame(tick);
  }

  // A short scan passes across each heading once. Keep its accessible name stable.
  const titles = [...document.querySelectorAll('h2')];
  const scans = new Map();
  function reveal(heading) {
    if (paused || scans.has(heading)) return;
    const lines = [heading.firstChild, heading.querySelector('em')?.firstChild].filter(Boolean);
    const original = lines.map(line => line.textContent);
    const started = performance.now();
    const symbols = '{}<>01/+=#';
    heading.setAttribute('aria-label', original.join(' '));
    function finish() {
      lines.forEach((line,i) => { line.textContent = original[i]; });
      scans.delete(heading);
    }
    function scan() {
      if (!scans.has(heading)) return;
      const t = (performance.now() - started) / 580;
      if (t >= 1 || paused) return finish();
      lines.forEach((line,i) => {
        const at = Math.floor((t * 1.4 - i * .19) * original[i].length);
        line.textContent = [...original[i]].map((letter,n) =>
          letter === ' ' || n < at - 1 || n > at ? letter : symbols[(n + at * 3) % symbols.length]
        ).join('');
      });
      setTimeout(scan, 46);
    }
    scans.set(heading, finish);
    scan();
  }
  const headingObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      headingObserver.unobserve(entry.target);
      reveal(entry.target);
    }
  }, {threshold:.7});
  titles.forEach(title => headingObserver.observe(title));
  const headline = document.querySelector('h1');
  headline.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') reveal(headline);
  });

  function syncMotion() {
    if (paused) scans.forEach(finish => finish());
    cancelAnimationFrame(frame);
    if (!paused && inView && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    motion.querySelector('span').textContent = paused ? 'Play motion' : 'Pause motion';
    motion.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
  }

  const hero = art.closest('.hero');
  hero.addEventListener('pointermove', event => {
    if (paused || event.pointerType !== 'mouse') return;
    const rect = canvas.getBoundingClientRect();
    pointer = {x:event.clientX-rect.left, y:event.clientY-rect.top};
  });
  hero.addEventListener('pointerleave', () => { pointer = null; });
  motion.hidden = false;
  motion.addEventListener('click', () => { paused = !paused; syncMotion(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; syncMotion(); });
  document.addEventListener('visibilitychange', syncMotion);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  }).observe(hero);
  new ResizeObserver(makeField).observe(art);
  new MutationObserver(makeField).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
  document.fonts.ready.then(makeField);
})();
