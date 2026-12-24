(() => {
  const mount = document.querySelector('#app');
  const root = mount.dataset.base;
  const isPreview = mount.dataset.preview === 'yes';
  const embedded = typeof UNIT11_ASSETS === 'undefined' ? {} : UNIT11_ASSETS;
  const asset = name => embedded[name] || root + 'assets/' + name;
  const routes = ['', 'lesson1', 'lesson2', 'lesson3', 'lesson1/part4', 'lesson1/part5', 'lesson2/part4', 'lesson2/part5', 'lesson3/part4', 'lesson3/part5', 'game'];
  const link = route => isPreview ? '#' + (route || 'unit11') : root + (route ? route + (route.includes('/part') ? '.html' : '/index.html') : 'index.html');
  const storageKey = 'mrs-trang-unit11-complete';
  const flags = new Set();
  try {
    for (const route of JSON.parse(localStorage.getItem(storageKey) || '[]')) flags.add(route);
  } catch { /* The lesson still works when storage is unavailable. */ }

  const lessons = [
    { subtitle: 'Where do you live?', topic: 'Địa chỉ nhà', photo: 'address-1.webp' },
    { subtitle: 'What’s the street like?', topic: 'Khu em sống', photo: 'street-3.webp' },
    { subtitle: 'My neighbourhood', topic: 'Đọc và viết', photo: 'address-8.webp' }
  ];
  const activities = {
    'lesson1/part4': { title: 'Listen and tick or cross', page: 7, instruction: 'Nghe và chọn ✓ nếu địa chỉ khớp tranh, hoặc ✗ nếu khác.', track: '3', duration: '1:00', segments: [[12.55,21.45],[22.4,30.5],[31.25,43.45],[44,56.45]] },
    'lesson1/part5': { title: 'Look, complete and read', page: 7, instruction: 'Nhìn biển địa chỉ, điền vào chỗ trống rồi đọc hội thoại.' },
    'lesson2/part4': { title: 'Listen and tick', page: 9, instruction: 'Nghe rồi chọn tranh A hoặc B phù hợp với từng đoạn hội thoại.', track: '6', duration: '0:43', segments: [[10.95,23.8],[24.7,38.85]] },
    'lesson2/part5': { title: 'Look, complete and read', page: 9, instruction: 'Nhìn tranh, hoàn thành hội thoại rồi đọc cùng bạn.' },
    'lesson3/part4': { title: 'Read and circle', page: 11, instruction: 'Đọc đoạn văn, rồi chọn đáp án cho từng câu.' },
    'lesson3/part5': { title: 'Let’s write', page: 11, instruction: 'Viết về nơi em sống. Em có thể dùng địa chỉ hoặc tên phố tưởng tượng.' }
  };
  const gameCards = [
    [24, 'Sunny Street', [14,24,42], ['Sunny Street','Garden Road','Rose Lane']],
    [37, 'Garden Road', [17,73,37], ['Apple Street','Garden Road','Sunny Street']],
    [16, 'Rose Lane', [16,61,26], ['Rose Lane','Maple Road','Garden Road']],
    [52, 'Maple Road', [25,52,50], ['Sunny Street','Rose Lane','Maple Road']],
    [48, 'Apple Street', [84,40,48], ['Garden Road','Apple Street','Rose Lane']]
  ];
  const marks = { good: '✓', bad: '✕', play: '▶', pause: '❚❚' };
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  let stopAudio = () => {};
  let cleanupGame = () => {};
  let cue;
  let muted = false;
  try { muted = localStorage.getItem('mrs-trang-unit11-effects') === 'off'; } catch {}

  function progress(route, checked) {
    if (checked) flags.add(route);
    else flags.delete(route);
    try { localStorage.setItem(storageKey, JSON.stringify([...flags])); } catch {}
  }

  function picture(name, alt, road = '', number = '') {
    return `<figure class="picture${road ? ' has-sign' : ''}"><img src="${asset(name)}" alt="${escape(alt)}" width="600" height="400">${road ? `<figcaption>${number ? `<span class="house-number">${number}</span>` : ''}<span class="road-sign">${escape(road)}</span></figcaption>` : ''}</figure>`;
  }

  function shell(inner, route) {
    mount.innerHTML = `
      <header class="site-head"><div class="frame head-inner">
        <a class="wordmark" href="${link('')}" aria-label="Mrs Trang’s English, Unit 11">
          <span class="brand-mark" aria-hidden="true">M<span>✦</span></span>
          <span><strong>Mrs Trang’s English</strong><small>GRADE 4 · GLOBAL SUCCESS</small></span>
        </a>
        ${route ? `<a class="head-link" href="${link('')}">‹ Unit 11</a>` : '<span class="term-pill">Học kỳ 2</span>'}
      </div></header>
      <main class="frame main-frame" id="main-content">${inner}</main>
      <footer class="frame site-footer"><span>Mrs Trang’s English</span><span>Tiếng Anh 4 · Unit 11</span></footer>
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
      <div class="hero-copy"><p class="unit-badge"><span aria-hidden="true">✦</span> UNIT 11</p>
      <h1 tabindex="-1">My home<span>.</span></h1>
      <p class="hero-question">Where do you live?</p><p class="hero-desc">Cùng khám phá địa chỉ nhà, đường phố và khu em sống.</p>
      <a class="primary hero-cta" href="${link('lesson1/part4')}">Bắt đầu Lesson 1 <span aria-hidden="true">→</span></a></div>
      <img class="hero-art" src="${asset('hero.webp')}" alt="Hai bạn nhỏ đứng trước ngôi nhà màu hồng" width="900" height="650">
    </section>
    <section class="lessons-area" aria-labelledby="lesson-title">
      <div class="section-head"><h2 id="lesson-title">Chọn bài học</h2><span>3 Lessons · 1 Game</span></div>
      <div class="tiles">${tiles}
        <a class="tile tile-game" href="${link('game')}"><div class="tile-art"><img src="${asset('hero.webp')}" alt="" width="900" height="650"><span aria-hidden="true">✦</span></div>
        <div class="tile-copy"><span class="tile-tag">Game</span><h3>Whispering</h3><p>Truyền tin địa chỉ</p><span class="tile-go">Chơi ngay <b aria-hidden="true">→</b></span></div></a>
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
    shell(heading('UNIT 11 · MY HOME', 'Lesson ' + num, lessons[num-1].subtitle) + `<div class="lesson-list">${tabs}</div>`, lesson);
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
    ${content.body}<p class="item-feedback" aria-live="polite"></p></fieldset>`;
  }

  function listening1() {
    const questions = [
      ['Le Loi Street','12','12 Le Loi Street',true],
      ['To Hieu Street','','To Hieu Road',false],
      ['Hoa Binh Road','15','50 Hoa Binh Road',false],
      ['Quang Trung Road','','Quang Trung Road',true]
    ];
    const cards = questions.map(([road,num], i) => {
      const n = i + 1;
      const body = picture('address-' + n + '.webp','Cảnh đường phố',road,num) + `<div class="options yes-no">${radio('q'+n,'true','<span aria-hidden="true">✓</span> Tick')}${radio('q'+n,'false','<span aria-hidden="true">✕</span> Cross')}</div>`;
      return activityCard(n,{head:audioButton(n),body});
    }).join('');
    return { html: `<div class="activity-grid four">${cards}</div>`, keys: questions.map(([, , heard, yes], i) => ({ name:'q'+(i+1), valid:[String(yes)], answer:(yes ? '✓' : '✕') + ' · ' + heard })) };
  }

  function listening2() {
    const place = [
      ['Một con ngõ làng nhỏ','Thành phố lớn có nhiều nhà cao tầng và xe cộ'],
      ['Con phố yên tĩnh','Con phố đông xe cộ']
    ];
    const cards = place.map((options, i) => {
      const n = i+1;
      const body = `<div class="options image-options">${options.map((alt,j) => {
        const letter = j ? 'B' : 'A';
        return radio('q'+n,letter,picture('street-'+(i*2+j+1)+'.webp',alt)+`<span class="option-letter">${letter}</span>`,'photo-option');
      }).join('')}</div>`;
      return activityCard(n,{head:audioButton(n),body});
    }).join('');
    return { html: `<div class="activity-grid two">${cards}</div>`, keys:[{name:'q1',valid:['B'],answer:'B · a big city'},{name:'q2',valid:['A'],answer:'A · a quiet street'}] };
  }

  function blank(name, size = 'medium', type = 'text') {
    return `<label class="blank ${size}"><span class="sr-only">${name}</span><input type="text" inputmode="${type}" name="${name}" aria-label="${name}" autocomplete="off" spellcheck="false" maxlength="90" placeholder="…"><span class="blank-feedback"></span></label>`;
  }

  function fillLesson1() {
    const rows = [
      ['Green Street','35',[
        'Where do you live?', 'I live at '+blank('Ô 1','short','numeric')+' Green Street.'
      ]],
      ['Tran Phu Road','',[
        'Where do you live?', 'I live in '+blank('Ô 2','long')+'.'
      ]],
      ['Thai Ha Street','4',[
        blank('Ô 3','short')+' do you live?', 'I live at '+blank('Ô 4','long')+'.'
      ]],
      ['London Road','',[
        'Where do you '+blank('Ô 5','short')+'?', 'I live '+blank('Ô 6','long')+'.'
      ]]
    ];
    return fillCards(rows,[
      ['35','thirty five'],['Tran Phu Road'],['Where'],['4 Thai Ha Street','four Thai Ha Street'],['live'],['in London Road']
    ], i => 'address-' + (i+5) + '.webp');
  }

  function fillLesson2() {
    const rows = [
      ['Tran Hung Dao Street','81',[
        'Where do you live?', 'I live at '+blank('Ô 1','long')+'.',
        'What’s the street like?', 'It’s a '+blank('Ô 2','medium')+' street.'
      ]],
      ['', '', [
        'Where do you '+blank('Ô 3','short')+'?', 'I live in a '+blank('Ô 4','medium')+'.',
        blank('Ô 5','medium')+' the village '+blank('Ô 6','short')+'?', 'It’s a busy village.'
      ]]
    ];
    return fillCards(rows,[
      ['81 Tran Hung Dao Street','eighty one Tran Hung Dao Street'],['quiet','wide'],['live'],['village'],['What’s','What is'],['like']
    ], i => i ? 'market.webp' : 'street-3.webp');
  }

  function fillCards(rows, answers, illustration) {
    const cards = rows.map(([road,num,lines],i) => {
      const n = i+1;
      const dialogue = `<div class="dialogue">${lines.map((line,j) => `<p><b class="speaker">${j%2 ? 'B' : 'A'}</b><span>${line}</span></p>`).join('')}</div>`;
      return activityCard(n,{body:picture(illustration(i),road ? 'Cảnh đường phố' : 'Cảnh chợ đông người ở làng',road,num)+dialogue});
    }).join('');
    return { html: `<div class="activity-grid two">${cards}</div>`, keys: answers.map((valid,i) => ({name:'Ô '+(i+1),valid,answer:valid[0],field:true})) };
  }

  function readExercise() {
    const rows = [
      ['I live in a … flat.',['big','small'],1],
      ['Le Lai Street is very … .',['busy','quiet'],0],
      ['My grandparents live in a … .',['city','village'],1],
      ['The village is … .',['quiet and beautiful','small and busy'],0]
    ];
    const reading = `<section class="read-passage" aria-label="Đoạn văn"><div><h2>Where I live</h2><p>I live in a small flat with my parents. It is in Le Lai Street. The street is very busy. At the weekend, I visit my grandparents. They live in a big house with a beautiful garden in a village. The village is quiet and beautiful.</p></div><img src="${asset('address-1.webp')}" alt="" width="600" height="400"></section>`;
    const cards = rows.map(([question,opts], i) => {
      const n = i+1;
      return activityCard(n,{ head:`<strong>${question}</strong>`, body:`<div class="options reading-options">${opts.map((choice,j) => radio('q'+n,String(j),`<b class="option-key">${j ? 'B' : 'A'}</b> ${choice}`)).join('')}</div>` });
    }).join('');
    return { html: reading + `<div class="activity-grid two">${cards}</div>`, keys: rows.map(([,opts,j],i) => ({name:'q'+(i+1),valid:[String(j)],answer:opts[j]})) };
  }

  function writeExercise() {
    const labels = ['Kiểu nhà','Người sống cùng','Nơi ở','Đặc điểm','Những gì có ít','Một thứ có ở đó','Nơi ở em yêu'];
    const field = i => `<label class="blank write-blank"><span class="sr-only">${labels[i]}</span><input name="write-${i}" aria-label="${labels[i]}" placeholder="…" type="text" maxlength="90" autocomplete="off"></label>`;
    const checks = ['Em đã viết mình sống ở đâu và cùng ai.', 'Em đã miêu tả khu vực và nêu thứ có ở đó.', 'Em đã đọc lại bài, kiểm tra chữ hoa và dấu chấm.'];
    return { write: true, html: `<div class="write-grid">
      <section class="write-card"><h2>My home</h2><div class="writing-lines">
      <p>I live in ${field(0)} with my ${field(1)}.</p><p>It is in ${field(2)}. It is ${field(3)}.</p>
      <p>There are not many ${field(4)} there, but there is ${field(5)}.</p><p>I love my ${field(6)}.</p>
      </div><details class="example"><summary>Xem bài mẫu</summary><p>I live in a small house with my family. It is in Sunny Street. It is quiet. There are not many shops there, but there is a park. I love my neighbourhood.</p></details></section>
      <fieldset class="checklist"><legend>Tự kiểm bài viết</legend>
      ${checks.map((text,i) => `<label><input type="checkbox" name="self-${i}"><span>${text}</span></label>`).join('')}</fieldset>
    </div>` };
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
        const note=box.querySelector(target.type === 'text' ? '.blank-feedback' : '.item-feedback');
        if (note) note.textContent = '';
      }
      result.hidden = true;
    });
    form.addEventListener('reset', () => {
      clear();
      progress(route,false);
      stopAudio();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      stopAudio();
      clear();
      const values = new FormData(form);
      if (content.write) {
        const filled = [...form.querySelectorAll('.write-blank input')].filter(input => input.value.trim());
        const checked = form.querySelectorAll('input[type=checkbox]:checked').length;
        const done = filled.length === 7 && checked === 3;
        progress(route,done);
        if (done) {
          feedback('good', 'Em đã hoàn thành bài viết!', '7/7 ô có nội dung và 3/3 mục tự kiểm.');
          celebrate(true);
        } else {
          feedback('note', 'Bài viết đang thực hiện', `${filled.length}/7 ô có nội dung · ${checked}/3 mục tự kiểm. Em có thể đọc lại và bổ sung bài.`);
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
      const outcomes = content.keys.map(key => {
        const [input] = fieldsFor(form,key.name);
        const box = input.closest(key.field ? '.blank' : '.exercise');
        const note = box.querySelector(key.field ? '.blank-feedback' : '.item-feedback');
        const correct = key.valid.some(answer => formatAnswer(answer) === formatAnswer(String(values.get(key.name))));
        box.dataset.status = correct ? 'good' : 'bad';
        note.textContent = correct ? '✓ Đúng' : '✕ Thử lại';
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
          for (const row of outcomes) if (!row.correct) row.note.textContent = 'Gợi ý: ' + row.key.answer;
          reveal.remove();
        });
        result.append(reveal);
      }
      celebrate(all);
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

  function celebrate(good) {
    const effects = document.querySelector('#effects');
    effects.replaceChildren();
    const wrap = document.createElement('div');
    wrap.className = good ? 'burst' : 'storm';
    wrap.innerHTML = good ? '<span class="sky-icon">☀</span>' : '<span class="sky-icon">ϟ</span>';
    if (good && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (let i=0;i<16;i++) {
        const particle = document.createElement('i');
        particle.style.setProperty('--x',((i%8)-3.5)*20+'px');
        particle.style.setProperty('--y',(Math.floor(i/8)*122+i%3*19-117)+'px');
        particle.style.setProperty('--c',['#fa7d93','#ffd067','#78cab4','#a88cf0'][i%4]);
        particle.style.setProperty('--r',i*47+'deg');
        wrap.append(particle);
      }
    }
    effects.append(wrap);
    setTimeout(() => wrap.remove(),1250);
    if (!muted && (embedded['right.mp3'] || mount.dataset.effects === 'yes')) {
      if (cue) cue.pause();
      cue = new Audio(asset(good ? 'right.mp3' : 'try-again.mp3'));
      cue.volume = .34;
      cue.play().catch(() => {});
    }
  }

  function game() {
    shell(heading('UNIT 11 · GAME', 'Whispering') +
      `<div class="game-layout"><div id="game-board" class="game-board"></div>
      <aside class="game-side"><img src="${asset('hero.webp')}" alt="" width="900" height="650"><div><h2>Cách chơi</h2><p id="mode-help"></p></div></aside></div>
      <div class="page-bottom"><a href="${link('')}">‹ Về Unit 11</a><button type="button" class="sound-toggle" aria-pressed="${!muted}">Hiệu ứng âm thanh: ${muted ? 'Tắt' : 'Bật'}</button></div>`, 'game');
    const board = document.querySelector('#game-board');
    const help = document.querySelector('#mode-help');
    let mode = 'team';
    let round = 0;
    let score = 0;
    let phase = 'ready';
    let timer;
    cleanupGame = () => clearTimeout(timer);
    function startNext() {
      round++;
      phase = round === gameCards.length ? 'finished' : 'ready';
      if (phase === 'finished') progress('game',true);
      show();
    }
    function startAgain(newMode = mode) {
      clearTimeout(timer);
      mode = newMode;
      round = score = 0;
      phase = 'ready';
      show();
    }
    function show() {
      help.textContent = mode === 'team' ? 'Bạn đầu tiên xem thẻ và thì thầm cho bạn kế tiếp. Ẩn thẻ trước khi bạn cuối chọn số nhà và tên đường.' : 'Xem thẻ trong 7 giây rồi nhớ lại số nhà và tên đường. Em có thể tự ẩn thẻ sớm.';
      board.innerHTML = `<div class="game-tabs" role="group" aria-label="Game mode" lang="en"><button type="button" data-mode="team" aria-pressed="${mode === 'team'}">Team mode</button><button type="button" data-mode="solo" aria-pressed="${mode === 'solo'}">Solo mode</button></div>`;
      if (phase === 'finished') {
        board.insertAdjacentHTML('beforeend', `<div class="game-end" role="status"><strong>${score}/${gameCards.length}</strong><h2>Hoàn thành trò chơi!</h2><p>Em đã tìm đúng ${score} địa chỉ.</p><button type="button" class="primary" data-game="reset">Chơi lại</button></div>`);
        return;
      }
      const [number,street,numbers,streets] = gameCards[round];
      board.insertAdjacentHTML('beforeend', `<div class="game-meter"><span>Vòng ${round+1}/${gameCards.length}</span><span>Điểm ${score}</span></div>
        <progress max="${gameCards.length}" value="${round}" aria-label="Số vòng đã hoàn thành"></progress>`);
      if (phase === 'ready') {
        board.insertAdjacentHTML('beforeend',`<div class="secret-card"><span class="envelope" aria-hidden="true">✉</span><h2>Địa chỉ bí mật</h2><button type="button" class="primary" data-game="show">Hiện thẻ</button></div>`);
      } else if (phase === 'peek') {
        board.insertAdjacentHTML('beforeend',`<div class="secret-card opened"><span class="envelope" aria-hidden="true">✉</span><h2 lang="en">I live at ${number} ${street}.</h2><button type="button" class="primary" data-game="hide">Ẩn thẻ và trả lời →</button></div>`);
      } else if (phase === 'guess') {
        board.insertAdjacentHTML('beforeend',`<form id="game-guess"><h2>Chọn địa chỉ em nghe được</h2><p>I live at … .</p>
          <fieldset><legend>Số nhà</legend><div class="options game-numbers">${numbers.map(n=>radio('number',n,n)).join('')}</div></fieldset>
          <fieldset><legend>Tên đường</legend><div class="options game-streets">${streets.map(s=>radio('street',s,s)).join('')}</div></fieldset>
          <button type="submit" class="primary">Kiểm tra</button><p role="status" class="game-warning"></p></form>`);
      } else if (phase === 'right' || phase === 'wrong') {
        board.insertAdjacentHTML('beforeend',`<div class="game-reply ${phase === 'right' ? 'good' : 'bad'}" role="status"><h2>${phase === 'right' ? '✓ Đúng rồi!' : '✕ Địa chỉ đúng là'}</h2><p>I live at ${number} ${street}.</p><button type="button" class="primary" data-game="next">${round+1 === gameCards.length ? 'Xem kết quả' : 'Vòng tiếp theo'} →</button></div>`);
      }
    }
    function hide() {
      clearTimeout(timer);
      phase = 'guess';
      show();
      board.querySelector('input').focus();
    }
    board.addEventListener('click',event => {
      const control = event.target.closest('button');
      if (!control) return;
      if (control.dataset.mode && control.dataset.mode !== mode) {
        startAgain(control.dataset.mode);
        board.querySelector(`[data-mode="${mode}"]`).focus();
      } else if (control.dataset.game === 'show') {
        phase = 'peek';
        show();
        board.querySelector('[data-game="hide"]').focus();
        if (mode === 'solo') timer = setTimeout(hide,7000);
      } else if (control.dataset.game === 'hide') hide();
      else if (control.dataset.game === 'next') {
        startNext();
        board.querySelector('[data-game="show"],[data-game="reset"]').focus();
      } else if (control.dataset.game === 'reset') {
        startAgain();
        board.querySelector('[data-game="show"]').focus();
      }
    });
    board.addEventListener('submit',event => {
      event.preventDefault();
      if (phase !== 'guess') return;
      const values = new FormData(event.target);
      if (!values.has('number') || !values.has('street')) {
        board.querySelector('.game-warning').textContent = 'Em hãy chọn cả số nhà và tên đường.';
        return;
      }
      const [number,street] = gameCards[round];
      const right = Number(values.get('number')) === number && values.get('street') === street;
      if (right) score++;
      phase = right ? 'right' : 'wrong';
      show();
      board.querySelector('[data-game="next"]').focus();
      celebrate(right);
    });
    show();
  }

  function routePage(focus = false) {
    stopAudio();
    cleanupGame();
    if (cue) cue.pause();
    stopAudio = () => {};
    cleanupGame = () => {};
    let route = isPreview ? location.hash.slice(1) : mount.dataset.route;
    if (!routes.includes(route)) route = '';
    if (!route) home();
    else if (route === 'game') game();
    else if (activities[route]) activityPage(route);
    else lessonPage(route);
    document.title = (activities[route]?.title || (route === 'game' ? 'Whispering' : 'Unit 11 · My home')) + ' · Mrs Trang’s English';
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
    button.textContent = 'Hiệu ứng âm thanh: ' + (muted ? 'Tắt' : 'Bật');
    try { localStorage.setItem('mrs-trang-unit11-effects',muted ? 'off' : 'on'); } catch {}
  });
  if (isPreview) window.addEventListener('hashchange',() => routePage(true));
  window.addEventListener('pagehide',() => { stopAudio(); cleanupGame(); });
  routePage();
})();
