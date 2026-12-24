(() => {
  const mount = document.querySelector('#app');
  const root = mount.dataset.base;
  const isPreview = mount.dataset.preview === 'yes';
  const embedded = typeof UNIT13_ASSETS === 'undefined' ? {} : UNIT13_ASSETS;
  const asset = name => embedded[name] || root + 'assets/' + name;
  const routes = ['', 'lesson1', 'lesson2', 'lesson3', 'lesson1/part4', 'lesson1/part5', 'lesson2/part4', 'lesson2/part5', 'lesson3/part4', 'lesson3/part5', 'game'];
  const link = route => isPreview ? '#' + (route || 'unit13') : root + (route ? route + (route.includes('/part') ? '.html' : '/index.html') : 'index.html');
  const storageKey = 'mrs-trang-unit13-complete';
  const flags = new Set();
  try {
    for (const route of JSON.parse(localStorage.getItem(storageKey) || '[]')) flags.add(route);
  } catch { /* The lesson still works when storage is unavailable. */ }

  const lessons = [
    {subtitle:'Is she tall?', topic:'Chiều cao và dáng người', photo:'basketball-tall.webp'},
    {subtitle:'What does she look like?', topic:'Tóc, mắt và khuôn mặt', photo:'portrait-long.webp'},
    {subtitle:'My family', topic:'Đọc và viết', photo:'hero.webp'}
  ];
  const activities = {
    'lesson1/part4': {title:'Listen and tick', page:19, instruction:'Nghe rồi chọn một tranh cho mỗi câu.', track:'23', duration:'0:40', segments:[[11.38,23.67],[24.48,36.07]]},
    'lesson1/part5': {title:'Look, complete and read', page:19, instruction:'Nhìn tranh, điền vào chỗ trống rồi đọc hội thoại.'},
    'lesson2/part4': {title:'Listen and number', page:21, instruction:'Nghe từng câu và đánh số 1–4 cho bốn bức tranh.', track:'27', duration:'0:49', segments:[[11.25,19.04],[20.30,27.32],[28.25,36.03],[36.95,44.79]]},
    'lesson2/part5': {title:'Look, complete and read', page:21, instruction:'Nhìn tranh và hoàn thành hai hội thoại về dáng người, tóc và khuôn mặt.'},
    'lesson3/part4': {title:'Read and complete', page:23, instruction:'Đọc đoạn văn, rồi điền từ hoặc cụm từ mô tả từng người.'},
    'lesson3/part5': {title:'Let’s write', page:23, instruction:'Viết về ngoại hình của các thành viên trong gia đình em.'}
  };
  const marks = { good: '✓', bad: '✕', play: '▶', pause: '❚❚' };
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  let stopAudio = () => {};
  let cue;
  let muted = false;
  try { muted = localStorage.getItem('mrs-trang-unit13-effects') === 'off'; } catch {}

  function progress(route, checked) {
    if (checked) flags.add(route);
    else flags.delete(route);
    try { localStorage.setItem(storageKey, JSON.stringify([...flags])); } catch {}
  }

  function picture(name, alt) {
    return `<figure class="picture"><img src="${asset(name)}" alt="${escape(alt)}" width="600" height="400"></figure>`;
  }

  function shell(inner, route) {
    mount.innerHTML = `
      <header class="site-head"><div class="frame head-inner">
        <a class="wordmark" href="${link('')}" aria-label="Mrs Trang’s English, Unit 13">
          <span class="brand-mark" aria-hidden="true">M<span>✦</span></span>
          <span><strong>Mrs Trang’s English</strong><small>GRADE 4 · GLOBAL SUCCESS</small></span>
        </a>
        ${route ? `<a class="head-link" href="${link('')}">‹ Unit 13</a>` : '<span class="term-pill">Học kỳ 2</span>'}
      </div></header>
      <main class="frame main-frame" id="main-content">${inner}</main>
      <footer class="frame site-footer"><span>Mrs Trang’s English</span><span>Tiếng Anh 4 · Unit 13</span></footer>
      <div id="effects" class="effects" aria-hidden="true"></div>
    `;
  }

  function heading(kicker, title, description, back = '') {
    return `<section class="page-heading">${back ? `<a class="back-link" href="${link(back)}">‹ Quay lại Lesson ${back.slice(-1)}</a>` : ''}
      <p class="kicker">${kicker}</p><h1 tabindex="-1">${title}</h1>${description ? `<p>${description}</p>` : ''}</section>`;
  }

  function home() {
    const tiles = lessons.map((lesson, i) => {
      const route = 'lesson' + (i + 1);
      const count = [4,5].filter(part => flags.has(route + '/part' + part)).length;
      return `<a class="tile tile-${i + 1}" href="${link(route)}">
        <div class="tile-art"><img src="${asset(lesson.photo)}" alt="" width="600" height="400"><span>0${i + 1}</span></div>
        <div class="tile-copy"><span class="tile-tag">${lesson.topic}</span><h3>Lesson ${i + 1}</h3><p>${lesson.subtitle}</p><span class="tile-go">${count === 2 ? '✓ Hoàn thành' : count ? '1 / 2 bài hoàn thành' : 'Part 4 &amp; Part 5'} <b aria-hidden="true">→</b></span></div>
      </a>`;
    }).join('');
    shell(`<section class="hero">
      <div class="hero-copy"><p class="unit-badge"><span aria-hidden="true">✦</span> UNIT 13</p>
      <h1 tabindex="-1">Appearance<span>.</span></h1>
      <p class="hero-question">What does she look like?</p><p class="hero-desc">Hỏi, đáp và miêu tả ngoại hình các thành viên trong gia đình.</p>
      <a class="primary hero-cta" href="${link('lesson1/part4')}">Bắt đầu Lesson 1 <span aria-hidden="true">→</span></a></div>
      <img class="hero-art" src="${asset('hero.webp')}" alt="Một gia đình sáu người trong vườn hoa" width="1152" height="768">
    </section>
    <section class="lessons-area" aria-labelledby="lesson-title">
      <div class="section-head"><h2 id="lesson-title">Chọn bài học</h2><span>3 Lessons · 1 Game</span></div>
      <div class="tiles">${tiles}
        <a class="tile tile-game" href="${link('game')}"><div class="tile-art"><img src="${asset('small-eyes.webp')}" alt="" width="610" height="610"><span aria-hidden="true">✦</span></div>
        <div class="tile-copy"><span class="tile-tag">Game</span><h3>Tic-tac-toe</h3><p>Nhìn tranh, đặt câu và nối ba ô</p><span class="tile-go">Chơi ngay <b aria-hidden="true">→</b></span></div></a>
      </div>
    </section>`, '');
  }

  function lessonPage(lesson) {
    const num = Number(lesson.slice(-1));
    const tabs = [4,5].map(n => {
      const route = lesson + '/part' + n;
      const content = activities[route];
      const intro = content.track ? 'Nghe và chọn' : num === 3 ? n === 4 ? 'Đọc hiểu' : 'Viết và tự kiểm' : 'Điền và đọc hội thoại';
      return `<a class="activity-tile" href="${link(route)}"><span class="part-disc">${n}</span><div><span>PART ${n} · ${intro}</span><h2>${content.title}</h2></div><span class="tile-arrow" aria-hidden="true">${flags.has(route) ? '✓' : '→'}</span></a>`;
    }).join('');
    shell(heading('UNIT 13 · APPEARANCE', 'Lesson ' + num, lessons[num-1].subtitle) + `<div class="lesson-list">${tabs}</div>`, lesson);
  }

  function audioButton(index) {
    return `<button type="button" class="clip" data-audio="${index-1}" aria-label="Nghe câu ${index}" aria-pressed="false"><span data-audio-icon aria-hidden="true">▶</span> Nghe câu ${index}</button>`;
  }

  function player(info) {
    return `<section class="player" aria-label="Audio gốc Track ${info.track}">
      <div class="player-icon" aria-hidden="true">♫</div>
      <div class="player-copy"><strong>Track ${info.track} · Audio gốc</strong><span>${info.duration} · Có nút nghe riêng từng câu</span></div>
      <button class="primary player-button" type="button" data-audio="full" aria-pressed="false"><span data-audio-icon aria-hidden="true">▶</span> Nghe cả bài</button>
      <progress id="audio-progress" max="1" value="0" aria-label="Tiến độ phát audio"></progress>
      <p class="sr-only" id="audio-message" role="status"></p>
      <audio id="listening-audio" preload="metadata" src="${asset('track-' + info.track + '.mp3')}"></audio>
    </section>`;
  }

  function radio(name, value, label, extra = '') {
    return `<label class="radio-value ${extra}"><input type="radio" name="${name}" value="${value}"><span class="radio-face">${label}</span></label>`;
  }

  function activityCard(index, content, extra = '') {
    return `<fieldset class="exercise ${extra}" data-question="${index}"><legend class="sr-only">Câu ${index}</legend>
    <div class="exercise-head"><span class="question-number" aria-hidden="true">${index}</span>${content.head || ''}</div>
    ${content.body}<p class="item-feedback" lang="en" aria-live="polite"></p></fieldset>`;
  }

  function listening1() {
    const pairs = [
      [['mother-tall', 'Woman in a blue jacket'], ['mother-short', 'Woman in a pink dress']],
      [['football-tall', 'Boy in blue with a football'], ['football-short', 'Boy in yellow with a football']]
    ];
    const cards = pairs.map((pair, index) => {
      const n = index + 1;
      const pictures = pair.map(([image, alt], j) => {
        const letter = j === 0 ? 'A' : 'B';
        return radio('q'+n, letter, picture(image+'.webp', alt) + `<span class="option-letter">${letter}</span>`, 'photo-option');
      }).join('');
      return activityCard(n, {head: audioButton(n), body: `<div class="options image-options paired-figures" lang="en">${pictures}</div>`});
    });
    const keys = [['A', 'A · slim and tall'], ['B', 'B · short']].map(([valid, answer], index) => ({
      name: 'q' + (index + 1), valid: [valid], answer
    }));
    return {html: `<div class="activity-grid two">${cards.join('')}</div>`, keys};
  }

  function listening2() {
    const portraits = [
      ['A', 'portrait-short', 'Girl in a blue sailor top', '2', 'short hair'],
      ['B', 'portrait-eyes', 'Girl with a red bow', '4', 'big eyes'],
      ['C', 'portrait-long', 'Girl in a burgundy top', '3', 'long hair'],
      ['D', 'portrait-round', 'Girl in a pink hat', '1', 'a round face']
    ];
    const numbers = ['1', '2', '3', '4'];
    const cards = portraits.map(([letter, image, alt]) => activityCard(letter, {
      head: '<strong>Tranh ' + letter + '</strong>',
      body: picture(image+'.webp',alt) + `<div class="options picture-numbers">${numbers.map(number => radio('picture'+letter, number, `<span aria-hidden="true">${number}</span><span class="sr-only">Tranh ${letter}, số ${number}</span>`)).join('')}</div>`
    }, 'number-card'));
    const keys = portraits.map(([letter, , , number, trait]) => ({
      name: 'picture' + letter, valid: [number], answer: number + ' · ' + trait
    }));
    const controls = `<div class="number-clips" role="group" aria-label="Nghe từng câu">${numbers.map(number => audioButton(number)).join('')}</div>`;
    return {html: controls + `<div class="activity-grid four">${cards.join('')}</div>`, keys, unique: true};
  }

  function blank(name, size = 'medium', detail = name) {
    return `<label class="blank ${size}"><span class="sr-only">${detail}</span><input type="text" name="${name}" aria-label="${detail}" autocomplete="off" spellcheck="false" maxlength="90" placeholder="…"><span class="blank-feedback" lang="en"></span></label>`;
  }

  function fillLesson1() {
    const rows = [
      ['basketball-tall', 'A boy reaching up to shoot a basketball', [
        'What does your brother look like?', 'He’s '+blank('Ô 1')+'.'
      ]],
      ['grandma-short', 'A grandmother reaching up to a bookshelf', [
        'What does your grandmother look like?', 'She’s '+blank('Ô 2')+'.'
      ]],
      ['grandpa-big', 'A grandfather smiling in a garden', [
        'What does your grandfather '+blank('Ô 3','short')+' like?', 'He’s '+blank('Ô 4')+'.'
      ]],
      ['mother-slim', 'A mother in a yellow blouse and green trousers', [
        blank('Ô 5','short')+' does your mother look like?', blank('Ô 6','long')+'.'
      ]]
    ];
    return fillCards(rows, [['tall'], ['short'], ['look'], ['big'], ['What'], ['She’s slim', 'She is slim']]);
  }

  function fillLesson2() {
    const rows = [
      ['football-tall', 'A boy in a blue shirt with a football', [
        'Do you have a brother, Mai?', 'Yes, I do.', 'What does he look like?',
        'He’s '+blank('Ô 1')+'. He has a round '+blank('Ô 2')+'.'
      ]],
      ['sister-slim', 'A girl with an auburn ponytail', [
        'Do you have a sister, Bill?', 'Yes, I do.', 'What does she '+blank('Ô 3')+'?',
        'She’s slim. She has '+blank('Ô 4','long')+'.'
      ]]
    ];
    return fillCards(rows, [['tall'], ['face'], ['look like'], ['long hair']]);
  }

  function fillCards(rows, answers) {
    const cards = rows.map(([image, alt, lines], i) => {
      const dialogue = `<div class="dialogue" lang="en">${lines.map((line, j) => `<p><b class="speaker">${j % 2 ? 'B' : 'A'}</b><span>${line}</span></p>`).join('')}</div>`;
      return activityCard(i + 1, {body: picture(image+'.webp', alt) + dialogue}, 'dialogue-card');
    }).join('');
    return {html: `<div class="activity-grid two">${cards}</div>`, keys: answers.map((valid, i) => ({name: 'Ô ' + (i + 1), valid, answer: valid[0], field: true}))};
  }

  function readExercise() {
    const passage = `<section class="read-passage" aria-label="Đoạn văn"><div lang="en"><h2>My family</h2><p>I have a big family: my grandfather, my grandmother, my father, my mother, my sister and me. My grandfather is big. My grandmother is big, too. My father is very tall. My mother is slim. She has long hair. My sister has a round face and big eyes.</p></div><img src="${asset('hero.webp')}" alt="" width="1152" height="768"></section>`;
    const items = [
      ['My grandfather and grandmother are', ['big']],
      ['My father is', ['very tall','tall']],
      ['My mother has', ['long hair']],
      ['My sister has', ['a round face and big eyes','big eyes and a round face']]
    ];
    const cards = items.map(([sentence], index) => activityCard(index+1, {
      body: `<p class="reading-sentence" lang="en">${sentence} ${blank('Ô '+(index+1),'long',sentence+' …')}.</p>`
    }, 'reading-card')).join('');
    const keys = items.map(([,valid], i) => ({name:'Ô '+(i+1),valid,answer:valid[0],field:true}));
    return {html: passage+`<div class="activity-grid two reading-questions">${cards}</div>`, keys};
  }

  function writeExercise() {
    const labels = ['Số thành viên', 'Dáng người của bố', 'Đặc điểm tóc, mặt hoặc mắt của bố', 'Dáng người của mẹ', 'Đặc điểm tóc, mặt hoặc mắt của mẹ', 'Người thân khác và đặc điểm của người ấy'];
    const field = (i, size = '') => `<label class="blank write-blank ${size}"><span class="sr-only">${labels[i]}</span><input name="write-${i}" aria-label="${labels[i]}" placeholder="…" type="text" maxlength="90" autocomplete="off"></label>`;
    const checks = ['Em đã viết số người trong gia đình.', 'Em đã mô tả bố, mẹ và một người thân khác.', 'Em đã dùng is với tính từ, has với đặc điểm tóc, mắt hoặc khuôn mặt.'];
    return {write: true, html: `<div class="write-grid">
      <section class="write-card"><h2 lang="en">My family</h2><div class="writing-lines" lang="en">
        <p>There are ${field(0,'short')} people in my family.</p>
        <p>My father is ${field(1)}. He has ${field(2)}.</p>
        <p>My mother is ${field(3)}. She has ${field(4)}.</p>
        <p>My ${field(5,'long')}. We love our family.</p>
      </div><details class="example"><summary>Xem bài mẫu</summary><p lang="en">There are four people in my family. My father is tall. He has short hair. My mother is slim. She has long hair. My sister has a round face and big eyes. We love our family.</p></details></section>
      <fieldset class="checklist"><legend>Tự kiểm bài viết</legend>
      ${checks.map((check, i) => `<label><input type="checkbox" name="self-${i}"><span>${check}</span></label>`).join('')}</fieldset>
    </div>`};
  }

  function actions(isWriting) {
    return `<div class="form-actions"><button type="submit" class="primary">${isWriting ? 'Kiểm tra bài viết' : 'Chấm bài'} <span aria-hidden="true">→</span></button><button type="reset" class="quiet-button">Làm lại</button></div>
      <div class="result" id="result" role="status" aria-live="polite" hidden></div>`;
  }

  function activityPage(route) {
    const info = activities[route];
    const [lesson,part] = route.split('/');
    const number = lesson.slice(-1);
    const other = part === 'part4' ? 'part5' : 'part4';
    const build = {
      'lesson1/part4':listening1,'lesson1/part5':fillLesson1,
      'lesson2/part4':listening2,'lesson2/part5':fillLesson2,
      'lesson3/part4':readExercise,'lesson3/part5':writeExercise
    };
    const content = build[route]();
    shell(heading(`LESSON ${number} · PART ${part.slice(-1)} · SGK TRANG ${info.page}`, info.title, info.instruction, lesson) +
      `<nav class="part-nav" aria-label="Hoạt động Lesson ${number}">${[4,5].map(n => `<a href="${link(lesson+'/part'+n)}"${part === 'part'+n ? ' aria-current="page"' : ''}>Part ${n}</a>`).join('')}</nav>` +
      (info.track ? player(info) : '') +
      `<form id="exercise-form" novalidate>${content.html}${actions(content.write)}</form>
      <div class="page-bottom"><a href="${link(lesson+'/'+other)}">${other === 'part5' ? 'Sang Part 5 →' : '‹ Về Part 4'}</a><button type="button" class="sound-toggle" aria-pressed="${!muted}">Hiệu ứng âm thanh: ${muted ? 'Tắt' : 'Bật'}</button></div>`, route);
    if (info.track) wirePlayer(info);
    wireForm(content,route);
  }

  function formatAnswer(text) {
    return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d')
      .replace(/[‘’]/g,"'").replace(/[.,!?]/g,'').replace(/-/g,' ').replace(/\s+/g,' ').trim();
  }

  function fieldsFor(form, name) {
    return [...form.elements].filter(element => element.name === name);
  }

  function wireForm(content, route) {
    const form = document.querySelector('#exercise-form');
    const result = document.querySelector('#result');
    const clear = () => {
      result.hidden = true;
      result.className = 'result';
      result.textContent = '';
      form.querySelectorAll('[data-status]').forEach(node => delete node.dataset.status);
      form.querySelectorAll('.item-feedback,.blank-feedback').forEach(node => node.textContent = '');
    };
    const feedback = (status, headingText, detail) => {
      result.className = 'result ' + status;
      result.innerHTML = `<strong>${headingText}</strong><p>${detail}</p>`;
      result.hidden = false;
    };
    form.addEventListener('input', event => {
      const target = event.target;
      const box = target.closest(target.type === 'text' ? '.blank' : '.exercise');
      if (box) {
        delete box.dataset.status;
        const note = box.querySelector(target.type === 'text' ? '.blank-feedback' : '.item-feedback');
        if (note) note.textContent = '';
      }
      result.hidden = true;
    });
    form.addEventListener('reset', () => {
      clear();
      progress(route,false);
      stopAudio();
      document.querySelector('#effects').replaceChildren();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      stopAudio();
      clear();
      const values = new FormData(form);
      if (content.write) {
        const fields = [...form.querySelectorAll('.write-blank input')];
        const checks = [...form.querySelectorAll('input[type=checkbox]')];
        const filled = fields.filter(input => input.value.trim()).length;
        const checked = checks.filter(input => input.checked).length;
        const done = filled === fields.length && checked === checks.length;
        progress(route,done);
        if (done) {
          feedback('good', 'Em đã hoàn thành bài viết!', `${filled}/${fields.length} ô có nội dung và ${checked}/${checks.length} mục tự kiểm.`);
          showFeedback(true, 'Well done!');
        } else {
          feedback('note', 'Bài viết đang thực hiện', `${filled}/${fields.length} ô có nội dung · ${checked}/${checks.length} mục tự kiểm. Em có thể đọc lại và bổ sung bài.`);
        }
        return;
      }

      const missing = content.keys.find(key => !String(values.get(key.name) || '').trim());
      if (missing) {
        const [first] = fieldsFor(form,missing.name);
        feedback('note', 'Còn chỗ chưa làm', 'Hoàn thành các câu hoặc ô trống rồi chấm bài nhé.');
        first.focus({preventScroll:true});
        first.closest('fieldset').scrollIntoView({block:'nearest',behavior:'smooth'});
        return;
      }
      if (content.unique && new Set(content.keys.map(key => values.get(key.name))).size !== content.keys.length) {
        feedback('note', 'Có số bị trùng', 'Mỗi số từ 1 đến 4 chỉ dùng một lần.');
        return;
      }
      const outcomes = content.keys.map(key => {
        const [input] = fieldsFor(form,key.name);
        const box = input.closest(key.field ? '.blank' : '.exercise');
        const note = box.querySelector(key.field ? '.blank-feedback' : '.item-feedback');
        const correct = key.valid.some(answer => formatAnswer(answer) === formatAnswer(String(values.get(key.name))));
        box.dataset.status = correct ? 'good' : 'bad';
        note.textContent = correct ? '✓ Well done!' : '↻ Try again!';
        return {correct,note,key};
      });
      const total = outcomes.filter(row => row.correct).length;
      const all = total === outcomes.length;
      progress(route,all);
      const unit = content.keys[0].field ? 'ô trống' : 'câu';
      feedback(all ? 'good' : 'bad', `${total}/${outcomes.length} ${unit} đúng`, all ? 'Tốt lắm! Em đã hoàn thành hoạt động này.' : 'Em có thể sửa các mục được đánh dấu rồi chấm lại.');
      if (!all) {
        const reveal = document.createElement('button');
        reveal.type = 'button';
        reveal.className = 'quiet-button';
        reveal.textContent = 'Xem đáp án gợi ý';
        reveal.addEventListener('click', () => {
          for (const row of outcomes) if (!row.correct) row.note.textContent = 'Hint: ' + row.key.answer;
          reveal.remove();
        });
        result.append(reveal);
      }
      showFeedback(all, all ? 'Excellent!' : 'Try again!');
    });
  }

  function wirePlayer(info) {
    const audio = document.querySelector('#listening-audio');
    const buttons = [...document.querySelectorAll('[data-audio]')];
    const meter = document.querySelector('#audio-progress');
    const status = document.querySelector('#audio-message');
    let selected = null;
    let until = null;
    let timer;
    let generation = 0;

    function reflect() {
      for (const button of buttons) {
        const playing = button === selected && !audio.paused;
        button.setAttribute('aria-pressed',String(playing));
        button.querySelector('[data-audio-icon]').textContent = playing ? marks.pause : marks.play;
      }
      meter.value = Number.isFinite(audio.duration) ? audio.currentTime / audio.duration : 0;
    }
    function pause() {
      generation++;
      clearTimeout(timer);
      audio.pause();
      selected = null;
      until = null;
      reflect();
    }
    function watch() {
      clearTimeout(timer);
      if (selected && !audio.paused && until !== null) {
        if (audio.currentTime >= until) pause();
        else timer = setTimeout(watch,Math.min(80,Math.max(12,(until-audio.currentTime)*1000)));
      }
      reflect();
    }
    async function play(button) {
      if (selected === button && !audio.paused) { pause(); return; }
      const run = ++generation;
      selected = button;
      const segment = button.dataset.audio === 'full' ? [0,null] : info.segments[Number(button.dataset.audio)];
      until = segment[1];
      document.querySelector('#audio-message').classList.add('sr-only');
      status.textContent = button.dataset.audio === 'full' ? 'Đang phát cả bài.' : button.getAttribute('aria-label');
      if (cue) cue.pause();
      try {
        audio.currentTime = segment[0];
        await audio.play();
        if (run === generation) watch();
      } catch (error) {
        if (run !== generation) return;
        pause();
        status.classList.remove('sr-only');
        status.textContent = 'Audio chưa phát được. Em hãy bấm Nghe lại.';
      }
    }
    buttons.forEach(button => button.addEventListener('click',() => play(button)));
    audio.addEventListener('timeupdate',watch);
    audio.addEventListener('ended',pause);
    audio.addEventListener('pause',reflect);
    audio.addEventListener('playing',watch);
    stopAudio = pause;
  }

  function showFeedback(good, message) {
    const effects = document.querySelector('#effects');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = document.createElement('div');
    scene.className = `feedback-scene ${good ? 'feedback-success' : 'feedback-retry'}`;
    scene.lang = 'en';
    scene.innerHTML = good
      ? `<div class="feedback-sky">
          ${reduced ? '' : '<div class="feedback-particles"></div>'}
          <div class="feedback-sticker"><span class="feedback-emblem feedback-sun"><i></i></span><strong></strong></div>
        </div>`
      : '<div class="retry-card"><span class="retry-lens" aria-hidden="true"></span><strong></strong><span class="retry-sparkle" aria-hidden="true">✦</span></div>';
    scene.querySelector('strong').textContent = message;

    if (good && !reduced) {
      const layer = scene.querySelector('.feedback-particles');
      const palette = ['#ffca43','#ff734e','#f94a9a','#8154ed','#31bfa8','#36ade5'];
      for (let i=0;i<42;i++) {
        const piece = document.createElement('i');
        const angle = i * 2.39996;
        const radius = 38 + (i * 19 % 69);
        piece.className = i % 4 === 0 ? 'is-star' : i % 4 === 1 ? 'is-ribbon' : 'is-dot';
        piece.style.setProperty('--dx', `${(Math.cos(angle) * radius).toFixed(2)}cqw`);
        piece.style.setProperty('--dy', `${(Math.sin(angle) * radius * .72).toFixed(2)}cqw`);
        piece.style.setProperty('--spin', `${(i % 2 ? -1 : 1) * (110 + i * 17)}deg`);
        piece.style.setProperty('--size', `${8 + i * 5 % 9}px`);
        piece.style.setProperty('--paint', palette[i % palette.length]);
        piece.style.setProperty('--delay', `${i % 8 * 32}ms`);
        layer.append(piece);
      }
    }
    effects.replaceChildren(scene);
    setTimeout(() => scene.remove(),reduced ? 1200 : 2100);
    if (!muted && (embedded['right.mp3'] || mount.dataset.effects === 'yes')) {
      if (cue) cue.pause();
      cue = new Audio(asset(good ? 'right.mp3' : 'try-again.mp3'));
      cue.volume = .34;
      cue.play().catch(() => {});
    }
  }

  function game() {
    const tiles = [
      {photo: 'portrait-eyes', alt: 'Girl with a red bow', subject: 'My sister', verb: 'has', trait: 'big eyes', distractor: 'small eyes'},
      {photo: 'grandpa-big', alt: 'Grandfather in a garden', subject: 'My grandfather', verb: 'is', trait: 'big', distractor: 'slim'},
      {photo: 'portrait-short', alt: 'Girl in a blue sailor top', subject: 'My friend', verb: 'has', trait: 'short hair', distractor: 'long hair'},
      {photo: 'basketball-tall', alt: 'Boy reaching up to a basketball hoop', subject: 'My brother', verb: 'is', trait: 'tall', distractor: 'short'},
      {photo: 'portrait-long', alt: 'Girl in a burgundy top', subject: 'My friend', verb: 'has', trait: 'long hair', distractor: 'short hair'},
      {photo: 'grandma-short', alt: 'Grandmother next to a tall bookcase', subject: 'My grandmother', verb: 'is', trait: 'short', distractor: 'tall'},
      {photo: 'portrait-round', alt: 'Girl with a pink hat', subject: 'My cousin', verb: 'has', trait: 'a round face', distractor: 'big eyes'},
      {photo: 'mother-slim', alt: 'Mother in a yellow blouse', subject: 'My mother', verb: 'is', trait: 'slim', distractor: 'big'},
      {photo: 'small-eyes', alt: 'Boy in a burgundy shirt', subject: 'My friend', verb: 'has', trait: 'small eyes', distractor: 'big eyes'}
    ];
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const firstTeam = 'X';
    let board = Array(tiles.length).fill(null);
    let team = firstTeam;
    let selected = null;
    let tried = null;
    let outcome = null;
    let winning = null;
    let draw = false;

    shell(heading('UNIT 13 · GAME', 'Tic-tac-toe') + `
      <section class="tic-game" id="tic-game" lang="en"></section>
      <div class="page-bottom"><a href="${link('')}">‹ Về Unit 13</a><button type="button" class="sound-toggle" data-language="en" lang="en" aria-pressed="${!muted}">Sound ${muted ? 'off' : 'on'}</button></div>`, 'game');
    const gameArea = document.querySelector('#tic-game');

    function renderBoard() {
      return `<section class="tic-board" aria-label="Tic-tac-toe board">
        <div class="tic-status"><span class="tic-team team-${team.toLowerCase()}" role="status">${winning ? `Team ${team} wins!` : draw ? 'Draw!' : `Team ${team}’s turn`}</span>${!winning && !draw ? '<button type="button" class="quiet-button tic-reset" data-action="reset">Play again</button>' : ''}</div>
        <div class="tic-grid" role="group" aria-label="Choose a square">${tiles.map((tile,i) => {
          const mark = board[i];
          const active = selected === i;
          const unavailable = mark || winning || draw || tried !== null || outcome !== null;
          return `<button type="button" class="tic-cell${mark ? ' filled team-'+mark.toLowerCase() : ''}${winning?.includes(i) ? ' winning' : ''}" aria-label="Square ${i+1}${mark ? ', Team '+mark : ', '+tile.alt}" aria-pressed="${active}" data-square="${i}"${unavailable ? ' disabled' : ''}>
            <img src="${asset(tile.photo+'.webp')}" alt="" width="600" height="600"><span class="tic-cell-number" aria-hidden="true">${i+1}</span>${mark ? `<strong aria-hidden="true">${mark}</strong>` : ''}
          </button>`;
        }).join('')}</div>
      </section>`;
    }

    function renderPrompt() {
      if (selected === null) {
        return `<section class="tic-panel tic-intro"><img src="${asset('hero.webp')}" alt="" width="1152" height="768"><div><h2>How to play</h2><p>Choose a square. Look at the picture and say the sentence. Then choose the matching sentence.</p><p>Get three squares in a row to win.</p></div></section>`;
      }
      const card = tiles[selected];
      const wrongVerb = card.verb === 'is' ? 'has' : 'is';
      const choices = [
        `${card.subject} ${card.verb} ${card.trait}.`,
        `${card.subject} ${wrongVerb} ${card.trait}.`,
        `${card.subject} ${card.verb} ${card.distractor}.`
      ];
      const order = [[0,2,1],[2,0,1],[1,2,0],[1,0,2]][selected % 4];
      const hint = card.verb === 'is' ? 'Use is with a describing word, like tall.' : 'Use has to describe hair, eyes or a face.';
      let title = 'Which sentence matches?';
      if (winning) title = `Team ${team} wins!`;
      else if (draw) title = 'Draw!';
      else if (outcome === true) title = tried === null ? 'Excellent!' : 'Well done!';
      else if (outcome === false) title = 'Read the answer!';
      return `<section class="tic-panel" aria-label="Picture clue"><div class="tic-clue">
        <img class="tic-clue-image" src="${asset(card.photo+'.webp')}" alt="${escape(card.alt)}" width="600" height="600">
        <div><p class="tic-clue-label">PICTURE CLUE</p><h2 tabindex="-1">${title}</h2>
        <p>${outcome === null ? 'Look at the picture and choose.' : choices[0]}</p></div>
        </div>${outcome === null ? `<div class="tic-answers" role="group" aria-label="Choose a sentence">
          ${order.map((choice,i) => `<button type="button" data-choice="${choice}"${choice === tried ? ' disabled' : ''}><span aria-hidden="true">${'ABC'[i]}</span>${choices[choice]}</button>`).join('')}
        </div>${tried !== null ? `<p class="tic-hint clue-hint" tabindex="-1" role="status">${hint}</p>` : ''}` :
        `<button class="primary tic-next" type="button" data-action="${winning || draw ? 'reset' : 'next'}">${winning || draw ? 'Play again' : 'Next turn →'}</button>`}</section>`;
    }

    function show(focusSelector) {
      gameArea.innerHTML = renderBoard() + renderPrompt();
      if (focusSelector) gameArea.querySelector(focusSelector)?.focus();
    }

    gameArea.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button.dataset.square !== undefined) {
        selected = Number(button.dataset.square);
        tried = null;
        document.querySelector('#effects').replaceChildren();
        show('.tic-clue h2');
        return;
      }
      if (button.dataset.choice !== undefined) {
        const choice = Number(button.dataset.choice);
        const correct = choice === 0;
        const retry = tried !== null;
        if (correct) {
          board[selected] = team;
          outcome = true;
          winning = lines.find(line => line.every(index => board[index] === team)) || null;
          draw = !winning && board.every(Boolean);
          if (winning || draw) progress('game', true);
        } else if (retry) {
          outcome = false;
        } else {
          tried = choice;
        }
        show(outcome === null ? '.tic-hint' : '.tic-next');
        showFeedback(correct, correct ? (retry ? 'Well done!' : 'Excellent!') : retry ? 'Read the answer!' : 'Look at the clue!');
        return;
      }
      if (button.dataset.action === 'next') {
        team = team === 'X' ? 'O' : 'X';
      } else if (button.dataset.action === 'reset') {
        board = Array(tiles.length).fill(null);
        team = firstTeam;
        winning = null;
        draw = false;
      } else return;
      selected = null;
      tried = null;
      outcome = null;
      document.querySelector('#effects').replaceChildren();
      show('.tic-cell:not(:disabled)');
    });

    show();
  }

  function routePage(focus = false) {
    stopAudio();
    if (cue) cue.pause();
    stopAudio = () => {};
    let route = isPreview ? location.hash.slice(1) : mount.dataset.route;
    if (!routes.includes(route)) route = '';
    if (!route) home();
    else if (route === 'game') game();
    else if (activities[route]) activityPage(route);
    else lessonPage(route);
    document.title = (activities[route]?.title || (route === 'game' ? 'Tic-tac-toe' : 'Unit 13 · Appearance')) + ' · Mrs Trang’s English';
    if (focus) {
      window.scrollTo(0,0);
      document.querySelector('h1').focus({preventScroll:true});
    }
  }
  mount.addEventListener('click',event => {
    const button = event.target.closest('.sound-toggle');
    if (!button) return;
    muted = !muted;
    if (muted && cue) cue.pause();
    button.setAttribute('aria-pressed',String(!muted));
    button.textContent = button.dataset.language === 'en' ? (muted ? 'Sound off' : 'Sound on') : 'Hiệu ứng âm thanh: ' + (muted ? 'Tắt' : 'Bật');
    try { localStorage.setItem('mrs-trang-unit13-effects',muted ? 'off' : 'on'); } catch {}
  });
  if (isPreview) window.addEventListener('hashchange',() => routePage(true));
  window.addEventListener('pagehide', () => {
    stopAudio();
    if (cue) cue.pause();
  });
  routePage();
})();
