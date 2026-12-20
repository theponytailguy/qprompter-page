(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const theme = $('.theme');
  const menu = $('#menu');
  const links = $('#links');
  const narrow = matchMedia('(max-width: 800px)');

  function applyTheme(light) {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    theme.title = light ? 'Switch to dark mode' : 'Switch to light mode';
    theme.setAttribute('aria-label',theme.title);
    theme.querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
    $('meta[name="theme-color"]').content = light ? '#faf9f7' : '#080809';
  }
  theme.hidden = false;
  try { applyTheme(localStorage.getItem('qp-theme') === 'light'); }
  catch { applyTheme(false); }
  theme.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme !== 'light');
    try { localStorage.setItem('qp-theme', document.documentElement.dataset.theme); }
    catch { /* The current page still supports switching themes. */ }
  });

  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  function sizeMenu() {
    menu.hidden = !narrow.matches;
    toggleMenu(false);
  }
  sizeMenu();
  narrow.addEventListener('change', sizeMenu);
  menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.main-nav')) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggleMenu(false);
      menu.focus();
    }
  });
  const chapters = all('.chapter');
  function updateNav() {
    const active = chapters.filter(section => section.getBoundingClientRect().top <= innerHeight*.38).at(-1);
    for (const anchor of links.querySelectorAll('a[href^="#"]')) {
      if (active && anchor.hash === '#' + active.id) anchor.setAttribute('aria-current','location');
      else anchor.removeAttribute('aria-current');
    }
  }
  function openPlatformList() {
    if (location.hash === '#platforms') $('#platforms').open = true;
  }
  $('.providers a').addEventListener('click', () => { $('#platforms').open = true; });
  window.addEventListener('hashchange', openPlatformList);
  window.addEventListener('scroll', updateNav, {passive:true});
  openPlatformList();
  updateNav();

  // Radio-like groups use real buttons, so keyboard and touch share the same controls.
  function options(container, select) {
    const buttons = all(container + ' .options button');
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      select(index);
    }));
  }

  // Scripted responses stay in the page. Only Start runs the demo.
  const rows = all('#queue li');
  const scenarios = [
    {
      prompts: rows.map(row => row.querySelector('span').textContent),
      replies: [
        'A QR code stores extra information for error correction. If enough of the pattern survives, the scanner can reconstruct missing data.',
        'Scratch a QR code and it might still scan. The secret? Extra data woven into the pattern helps your phone fill in the gaps.',
        '01 · Close up on a scratch.   02 · Highlight the extra data in the pattern.   03 · Pull back as the phone opens the link.'
      ]
    },
    {
      prompts: ['Explain why sunsets on Mars look blue.', 'Compare that with a sunset on Earth.', 'Make a flashcard from the comparison.'],
      replies: [
        'Fine Martian dust scatters blue light forward, concentrating it near the setting Sun.',
        'On Earth, air molecules scatter blue light away from the direct path. On Mars, dust directs much of it toward the observer.',
        'Front — What creates the blue glow near a Martian sunset? Back — Fine dust scatters blue light forward, toward the viewer.'
      ]
    },
    {
      prompts: ['Explain a SQL LEFT JOIN with two tables.', 'Show a query that keeps every customer.', 'What if a customer has no orders?'],
      replies: [
        'Think of customers on the left and orders on the right. A LEFT JOIN keeps every customer, even when there is no matching order.',
        'SELECT c.name, o.id FROM customers AS c LEFT JOIN orders AS o ON c.id = o.customer_id;',
        'The customer still has a row. The order ID in that row is NULL because there was no matching order.'
      ]
    }
  ];
  const start = $('#start'), reset = $('#reset'), reply = $('#output');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function saveSample(n) {
    // The extension's Import .txt reads one prompt per non-empty line.
    const save = $('#save-sample');
    save.download = 'qprompter-' + ['video','study','sql'][n] + '.txt';
    save.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(scenarios[n].prompts.join('\n')+'\n');
  }
  saveSample(0);
  let scenario = scenarios[0], stage = 'idle', index = 0, progress = 0, previous = 0, timerId;
  const answerTime = 2800, gap = 1350;

  function render() {
    const active = stage === 'running';
    const finished = stage === 'done';
    const sent = stage === 'idle' ? 0 : index + 1;
    const ready = progress >= answerTime;
    start.querySelector('span').textContent = {idle:'Start demo', running:'Pause', paused:'Resume', done:'Replay'}[stage];
    start.querySelector('use').setAttribute('href', active ? '#pause' : finished ? '#again' : '#play');
    reset.disabled = stage === 'idle';
    rows.forEach((row,n) => {
      const complete = n < index || (n === index && ready);
      const current = n === index && stage !== 'idle' && !complete;
      row.className = complete ? 'sent' : current ? 'waiting' : '';
      row.querySelector('span').textContent = scenario.prompts[n];
      row.querySelector('strong').textContent = complete ? 'Replied' : current ? (active ? 'Waiting' : 'Paused') : 'Queued';
    });
    $('#count').textContent = finished ? '3 of 3 complete' : sent + ' of 3 sent';
    $('#demo-label').textContent = {idle:'Simulated chat',running:ready?'Waiting for next prompt':'Sample reply ' + (index+1),paused:'Paused',done:'Queue complete'}[stage];
    if (stage === 'idle') reply.textContent = 'Replies will appear here as the queue runs.';
  }

  function step() {
    if (stage !== 'running') return;
    const wasWriting = progress < answerTime;
    const now = performance.now();
    progress += now - previous;
    previous = now;
    if (progress >= answerTime + gap || (index === rows.length-1 && progress >= answerTime)) {
      if (index === rows.length-1) {
        stage = 'done';
        reply.textContent = scenario.replies[index];
        render();
        return;
      }
      index++;
      progress = 0;
      render();
    } else if (wasWriting && progress >= answerTime) {
      render();
    }
    const full = scenario.replies[index];
    const portion = reduceMotion.matches ? 1 : Math.min(1,progress/(answerTime-320));
    const visible = full.slice(0,Math.ceil(portion*full.length));
    if (visible !== reply.textContent) reply.textContent = visible;
    timerId = setTimeout(step, 40);
  }
  function stop() {
    clearTimeout(timerId);
    stage = 'idle';
    progress = index = 0;
    render();
  }
  start.addEventListener('click', () => {
    if (stage === 'running') {
      stage = 'paused';
      clearTimeout(timerId);
    } else {
      if (stage === 'done') stop();
      stage = 'running';
      previous = performance.now();
      timerId = setTimeout(step, 40);
    }
    render();
  });
  reset.addEventListener('click', stop);
  options('#demo', n => { scenario = scenarios[n]; saveSample(n); stop(); });

  // Four single-input examples from the bundled QPrompter 1.5.0 template library.
  const templates = [
    ['Topic','how a QR code survives a scratch','Write a 60-second video script about {topic}. Include a 3-second hook, beat-by-beat narration, visual directions, and a closing CTA.'],
    ['Topic','SQL joins','Create a quiz on {topic}. Include 10 multiple-choice questions, 5 short-answer questions, answer key, and explanations.'],
    ['Topic','the planets in our solar system','Create 30 flashcards for {topic}. Format each as front and back, covering definitions, examples, processes, and common misconceptions.'],
    ['Scene','a train crossing a snowy valley at dawn','Image prompt: cinematic still of {scene}, dramatic lighting, anamorphic composition, film grain, rich color grading, atmospheric depth, detailed environment, high resolution.']
  ];
  let selected = 0;
  const input = $('#topic');
  const copyPrompt = $('[data-copy="prompt"]');
  function updatePrompt() {
    const [before,after] = templates[selected][2].split(/\{\w+\}/);
    const mark = document.createElement('mark');
    mark.textContent = input.value.trim() || input.placeholder;
    $('#prompt').replaceChildren(before,mark,after);
    copyPrompt.disabled = !input.value.trim();
    copyPrompt.classList.remove('copied');
    copyPrompt.querySelector('span').textContent = 'Copy prompt';
  }
  function selectTemplate(index) {
    selected = index;
    const [label,value] = templates[index];
    $('label[for="topic"]').textContent = label;
    input.placeholder = 'Your ' + label.toLowerCase();
    input.value = value;
    updatePrompt();
  }
  input.addEventListener('input', () => {
    templates[selected][1] = input.value;
    updatePrompt();
  });
  options('#template-lab',selectTemplate);
  selectTemplate(0);

  all('[data-copy]').forEach(button => {
    const label = button.querySelector('span');
    const original = label.textContent;
    let timer;
    button.addEventListener('click', async () => {
      const id = button.dataset.copy;
      const text = id === 'guide' ? $('.install-links a').href : document.getElementById(id).textContent;
      try {
        await navigator.clipboard.writeText(text);
        clearTimeout(timer);
        label.textContent = 'Copied';
        button.classList.add('copied');
        $('#feedback').textContent = 'Copied to clipboard.';
        timer = setTimeout(() => {
          button.classList.remove('copied');
          label.textContent = original;
          $('#feedback').textContent = '';
        }, 2200);
      } catch {
        const dialog = $('#manual-copy');
        const area = dialog.querySelector('textarea');
        area.value = text;
        dialog.showModal();
        area.focus();
        area.select();
      }
    });
  });
})();
