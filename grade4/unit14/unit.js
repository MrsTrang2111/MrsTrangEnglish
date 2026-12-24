(() => {
  const mount = document.querySelector('#app');
  const root = mount.dataset.base;
  const isPreview = mount.dataset.preview === 'yes';
  const embedded = typeof UNIT14_ASSETS === 'undefined' ? {} : UNIT14_ASSETS;
  const asset = name => embedded[name] || root + 'assets/' + name;
  const routes = ['', 'lesson1', 'lesson2', 'lesson3', 'lesson1/part4', 'lesson1/part5', 'lesson2/part4', 'lesson2/part5', 'lesson3/part4', 'lesson3/part5', 'game'];
  const link = route => isPreview ? '#' + (route || 'unit14') : root + (route ? route + (route.includes('/part') ? '.html' : '/index.html') : 'index.html');
  const storageKey = 'mrs-trang-unit14-complete';
  const flags = new Set();
  try {
    for (const route of JSON.parse(localStorage.getItem(storageKey) || '[]')) flags.add(route);
  } catch { /* The lesson still works when storage is unavailable. */ }

  const lessons = [
    {subtitle:'When do you watch TV?', topic:'Thời điểm trong ngày', photo:'tv-evening.webp'},
    {subtitle:'What do you do in the morning?', topic:'Việc nhà', photo:'clothes.webp'},
    {subtitle:'My Sunday', topic:'Đọc và viết', photo:'hero.webp'}
  ];
  const activities = {
    'lesson1/part4': {title:'Listen and tick or cross', page:25, instruction:'Nghe và chọn Tick nếu hoạt động và thời điểm khớp tranh. Chọn Cross nếu khác.',track:'33',duration:'0:46',segments:[[12.13,19.06],[20.45,26.96],[28.02,34.55],[35.74,41.63]]},
    'lesson1/part5': {title:'Look, complete and read', page:25, instruction:'Nhìn tranh và đồng hồ, điền từ rồi đọc hội thoại.'},
    'lesson2/part4': {title:'Listen and number', page:27, instruction:'Nghe từng câu và chọn số 1–4 cho bốn tranh.',track:'37',duration:'0:57',segments:[[11.22,20.13],[22.40,31.48],[33.05,42.99],[44.32,54.44]]},
    'lesson2/part5': {title:'Look, complete and read', page:27, instruction:'Nhìn tranh, hoàn thành hai hội thoại về việc nhà và thời điểm trong ngày.'},
    'lesson3/part4': {title:'Read and match', page:29, instruction:'Đọc đoạn văn. Chọn một thời điểm rồi chọn hoạt động để nối. Một thời điểm có thể ghép với hai hoạt động.'},
    'lesson3/part5': {title:'Let’s write', page:29, instruction:'Viết các hoạt động của em vào ba buổi trong ngày Chủ nhật.'}
  };
  const marks = { good: '✓', bad: '✕', play: '▶', pause: '❚❚' };
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  let stopAudio = () => {};
  let cue;
  let muted = false;
  try { muted = localStorage.getItem('mrs-trang-unit14-effects') === 'off'; } catch {}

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
        <a class="wordmark" href="${link('')}" aria-label="Mrs Trang’s English, Unit 14">
          <span class="brand-mark" aria-hidden="true">M<span>✦</span></span>
          <span><strong>Mrs Trang’s English</strong><small>GRADE 4 · GLOBAL SUCCESS</small></span>
        </a>
        ${route ? `<a class="head-link" href="${link('')}">‹ Unit 14</a>` : '<span class="term-pill">Học kỳ 2</span>'}
      </div></header>
      <main class="frame main-frame" id="main-content">${inner}</main>
      <footer class="frame site-footer"><span>Mrs Trang’s English</span><span>Tiếng Anh 4 · Unit 14</span></footer>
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
      <div class="hero-copy"><p class="unit-badge"><span aria-hidden="true">✦</span> UNIT 14</p>
      <h1 tabindex="-1">Daily activities<span>.</span></h1>
      <p class="hero-question">What do you do in the morning?</p><p class="hero-desc">Hỏi và đáp về các hoạt động hằng ngày và những việc em làm cùng gia đình.</p>
      <a class="primary hero-cta" href="${link('lesson1/part4')}">Bắt đầu Lesson 1 <span aria-hidden="true">→</span></a></div>
      <img class="hero-art" src="${asset('hero.webp')}" alt="Các thành viên cùng dọn nhà, chuẩn bị bữa ăn và rửa bát" width="1152" height="768">
    </section>
    <section class="lessons-area" aria-labelledby="lesson-title">
      <div class="section-head"><h2 id="lesson-title">Chọn bài học</h2><span>3 Lessons · 1 Game</span></div>
      <div class="tiles">${tiles}
        <a class="tile tile-game" href="${link('game')}"><div class="tile-art"><img src="${asset('music-noon.webp')}" alt="" width="610" height="610"><span aria-hidden="true">✦</span></div>
        <div class="tile-copy"><span class="tile-tag">Game</span><h3>Miming game</h3><p>Xem động tác, đoán việc và thời điểm</p><span class="tile-go">Chơi ngay <b aria-hidden="true">→</b></span></div></a>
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
    shell(heading('UNIT 14 · DAILY ACTIVITIES', 'Lesson ' + num, lessons[num-1].subtitle) + `<div class="lesson-list">${tabs}</div>`, lesson);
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

  const times = {
    morning: 'in the morning',
    noon: 'at noon',
    afternoon: 'in the afternoon',
    evening: 'in the evening'
  };

  const chores = [
    {letter:'a', photo:'floor', alt:'A boy with a mop and bucket', action:'clean the floor', period:'afternoon'},
    {letter:'b', photo:'dishes', alt:'A boy washing a plate at a sink', action:'wash the dishes', period:'evening'},
    {letter:'c', photo:'clothes', alt:'A girl washing clothes in a basin', action:'wash the clothes', period:'morning'},
    {letter:'d', photo:'cooking', alt:'A girl helping her mum prepare a meal', action:'help with the cooking', period:'afternoon'}
  ];

  function timedPicture(image, alt, clock) {
    return `<figure class="picture timed-picture"><img src="${asset(image+'.webp')}" alt="${escape(alt)}" width="610" height="610">${clock ? `<span class="clock" lang="en">${clock}</span>` : ''}</figure>`;
  }

  function listening1() {
    const scenes = [
      {photo:'tv-morning', alt:'A boy watching TV in the morning', clock:'7:00 AM', matches:false, heard:'in the evening'},
      {photo:'read-afternoon', alt:'A boy reading a book in the afternoon', clock:'5:00 PM', matches:true, heard:'in the afternoon'},
      {photo:'tv-afternoon', alt:'A girl watching TV in the afternoon', clock:'2:15 PM', matches:false, heard:'at noon'},
      {photo:'read-evening', alt:'A girl reading a book by a lamp in the evening', matches:false, heard:'in the morning'}
    ];
    const cards = scenes.map((item, i) => {
      const n = i + 1;
      const options = radio('q'+n, 'true', '<span aria-hidden="true">✓</span> Tick') + radio('q'+n, 'false', '<span aria-hidden="true">✗</span> Cross');
      const body = timedPicture(item.photo,item.alt,item.clock) + `<div class="options listen-options" lang="en">${options}</div>`;
      return activityCard(n, {head: audioButton(n), body}, 'listen-card');
    });
    const keys = scenes.map((item,i) => ({name:'q'+(i+1),valid:[String(item.matches)],answer:(item.matches ? '✓' : '✗') + ' · ' + item.heard}));
    return {html:`<div class="activity-grid four">${cards.join('')}</div>`, keys};
  }

  function listening2() {
    const order = [
      ['a','dishes','2'],
      ['b','cooking','4'],
      ['c','clothes','1'],
      ['d','floor','3']
    ];
    const numbers = ['1','2','3','4'];
    const cards = order.map(([letter, photo]) => {
      const {alt} = chores.find(item => item.photo === photo);
      const options = numbers.map(n => radio('picture-'+letter,n,`<span aria-hidden="true">${n}</span><span class="sr-only">Tranh ${letter}, số ${n}</span>`)).join('');
      return activityCard(letter, {head:'<strong>Tranh '+letter.toUpperCase()+'</strong>', body:timedPicture(photo,alt)+`<div class="options picture-numbers">${options}</div>`},'number-card');
    });
    const keys = order.map(([letter,photo,n]) => ({name:'picture-'+letter,valid:[n],answer:n+' · '+chores.find(item => item.photo===photo).action}));
    return {
      html: `<div class="number-clips" role="group" aria-label="Nghe từng câu">${numbers.map(audioButton).join('')}</div><div class="activity-grid four">${cards.join('')}</div>`,
      keys, unique: true
    };
  }

  function blank(name, size = 'medium', detail = name) {
    return `<label class="blank ${size}"><span class="sr-only">${detail}</span><input type="text" name="${name}" aria-label="${detail}" autocomplete="off" spellcheck="false" maxlength="90" placeholder="…"><span class="blank-feedback" lang="en"></span></label>`;
  }

  function fillLesson1() {
    const rows = [
      {images:[['tv-evening','A family watching TV after dark']], lines:['When do you watch TV?', 'In the '+blank('Ô 1')+'.']},
      {images:[['housework-afternoon','A boy wiping a table','5:00 PM']], lines:['When do you do the housework?', 'In the '+blank('Ô 2')+'.']},
      {images:[['music-noon','A girl wearing headphones','11:50 AM']], lines:['When do you '+blank('Ô 3','long')+'?', 'At '+blank('Ô 4','short')+'.']},
      {images:[['read-morning','A boy reading a book','7:00 AM']], lines:[blank('Ô 5','short')+' do you read books?', 'In the '+blank('Ô 6')+'.']}
    ];
    return fillCards(rows,[['evening'],['afternoon'],['listen to music'],['noon'],['When'],['morning']]);
  }

  function fillLesson2() {
    const rows = [
      {images:[['clothes','A girl washing clothes','7:30 AM'],['dishes','A boy doing the dishes','11:50 AM']], lines:[
        'What do you do in the morning?', 'I wash my '+blank('Ô 1')+'.',
        blank('Ô 2','short')+' do you do at noon?', 'I wash the dishes.'
      ]},
      {images:[['cooking','A girl helping to get dinner ready','5:30 PM'],['tv-evening','A family watching television','7:00 PM']], lines:[
        'What do you do in the '+blank('Ô 3')+'?', 'I help my mum with the cooking.',
        'And in the '+blank('Ô 4')+', what do you do?', 'We watch '+blank('Ô 5','short')+' together.'
      ]}
    ];
    return fillCards(rows,[['clothes'],['What'],['afternoon'],['evening'],['TV','television']]);
  }

  function fillCards(rows, answers) {
    const cards = rows.map(({images, lines},i) => {
      const photos = `<div class="dialogue-pictures${images.length > 1 ? ' pair' : ''}">${images.map(args => timedPicture(...args)).join('')}</div>`;
      const dialogue = `<div class="dialogue" lang="en">${lines.map((line,j) => `<p><b class="speaker">${j % 2 ? 'B' : 'A'}</b><span>${line}</span></p>`).join('')}</div>`;
      return activityCard(i+1,{body:photos+dialogue},'dialogue-card');
    }).join('');
    return {html:`<div class="activity-grid two">${cards}</div>`, keys:answers.map((valid,i) => ({name:'Ô '+(i+1),valid,answer:valid[0],field:true}))};
  }

  function readExercise() {
    const text = 'It is Sunday today. We are at home. I do the housework with my parents. In the morning, I wash the clothes. In the afternoon, I help my mum with the cooking and clean the floor. In the evening, my dad and I wash the dishes.';
    const options = Object.entries(times).filter(([key]) => key !== 'noon');
    const periods = options.map(([key,label],i) => `<button class="match-period" type="button" data-period="${key}" aria-pressed="false"><b>${i+1}</b><span>${label}</span></button>`).join('');
    const tasks = chores.map(task => `<fieldset class="exercise match-task">
      <legend class="sr-only">${task.action}</legend>
      <input type="hidden" name="match-${task.letter}">
      <button class="match-button" type="button" data-task="${task.letter}">
        <img src="${asset(task.photo+'.webp')}" alt="" width="610" height="610"><span><span class="match-action"><b>${task.letter.toUpperCase()}</b> ${task.action}</span><span class="match-tag" hidden></span></span>
      </button><p class="item-feedback" lang="en" aria-live="polite"></p>
    </fieldset>`).join('');
    return {
      matching:true,
      html:`<section class="read-passage" aria-label="Đoạn văn"><div lang="en"><h2>Sunday at home</h2><p>${text}</p></div><img src="${asset('hero.webp')}" alt="" width="1152" height="768"></section>
      <div class="match-box"><div class="match-grid" lang="en"><section class="match-periods"><h2>Time of day</h2>${periods}</section><section class="match-tasks"><h2>Activities</h2>${tasks}</section></div>
      <p id="match-status" class="match-status" role="status">Chọn một thời điểm, rồi chọn hoạt động tương ứng.</p></div>`,
      keys:chores.map(task => ({name:'match-'+task.letter,valid:[task.period],answer:times[task.period]}))
    };
  }

  function wireMatching() {
    const box = document.querySelector('.match-box');
    const status = document.querySelector('#match-status');
    const form = box.closest('form');
    const periodButtons = [...box.querySelectorAll('[data-period]')];
    let selected = '';
    box.addEventListener('click', event => {
      const period = event.target.closest('[data-period]');
      if (period) {
        selected = period.dataset.period;
        periodButtons.forEach(button => button.setAttribute('aria-pressed', String(button === period)));
        status.textContent = 'Đã chọn ' + times[selected] + '. Bây giờ chọn hoạt động.';
        return;
      }
      const task = event.target.closest('[data-task]');
      if (!task) return;
      if (!selected) {
        status.textContent = 'Em hãy chọn một thời điểm trước.';
        periodButtons[0].focus();
        return;
      }
      const field = task.closest('fieldset').querySelector('input');
      field.value = selected;
      field.dispatchEvent(new Event('input',{bubbles:true}));
      const tag = task.querySelector('.match-tag');
      tag.textContent = times[selected];
      tag.hidden = false;
      status.textContent = 'Đã nối ' + chores.find(item => item.letter === task.dataset.task).action + ' với ' + times[selected] + '.';
    });
    form.addEventListener('reset', () => {
      selected = '';
      periodButtons.forEach(button => button.setAttribute('aria-pressed','false'));
      box.querySelectorAll('.match-tag').forEach(tag => {tag.hidden = true; tag.textContent = '';});
      box.querySelectorAll('input[type="hidden"]').forEach(field => field.value = '');
      status.textContent = 'Chọn một thời điểm, rồi chọn hoạt động tương ứng.';
    });
  }

  function writeExercise() {
    const labels = ['Việc thứ nhất vào buổi sáng','Việc thứ hai vào buổi sáng','Việc thứ nhất vào buổi chiều','Việc thứ hai vào buổi chiều','Việc làm với gia đình vào buổi tối'];
    const field = i => `<label class="blank write-blank long"><span class="sr-only">${labels[i]}</span><input name="write-${i}" aria-label="${labels[i]}" placeholder="…" type="text" maxlength="90" autocomplete="off"></label>`;
    const checks = ['Em đã viết đủ ba buổi sáng, chiều và tối.', 'Em đã viết hai việc buổi sáng, hai việc buổi chiều và một việc với gia đình vào buổi tối.', 'Em đã đọc lại các câu bắt đầu bằng In the morning, In the afternoon và In the evening.'];
    return {write:true,html:`<div class="write-grid"><section class="write-card"><h2 lang="en">My Sunday</h2><div class="writing-lines" lang="en">
      <p>I do a lot of housework on Sundays.</p><p>In the morning, I ${field(0)} and ${field(1)}.</p><p>In the afternoon, I ${field(2)} and ${field(3)}.</p>
      <p>In the evening, I ${field(4)} with my family.</p></div>
      <details class="example"><summary>Xem bài mẫu</summary><p lang="en">I do a lot of housework on Sundays. In the morning, I wash the clothes and make my bed. In the afternoon, I help with the cooking and clean the floor. In the evening, I wash the dishes with my family.</p></details></section>
      <fieldset class="checklist"><legend>Tự kiểm bài viết</legend>${checks.map((text,i) => `<label><input type="checkbox" name="self-${i}"><span>${text}</span></label>`).join('')}</fieldset></div>`};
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
    if (content.matching) wireMatching();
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
        const control = first.type === 'hidden' ? first.closest('fieldset').querySelector('button') : first;
        control.focus({preventScroll:true});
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
    const rounds = [
      {photo:'clothes', alt:'A girl washing clothes', clock:'7:30 AM', action:'wash my clothes', when:'morning', other:['wash the dishes','clean the floor'], hint:'Look for fabric, water and a laundry basket.'},
      {photo:'dishes', alt:'A boy washing a plate', clock:'12:00 PM', action:'wash the dishes', when:'noon', other:['wash my clothes','help with the cooking'], hint:'Look for a plate and a kitchen sink.'},
      {photo:'floor', alt:'A boy using a mop', clock:'3:15 PM', action:'clean the floor', when:'afternoon', other:['help with the cooking','wash the dishes'], hint:'Look for a mop and a bucket.'},
      {photo:'cooking', alt:'A girl helping her mum prepare vegetables', clock:'6:30 PM', action:'help with the cooking', when:'evening', other:['wash the dishes','wash my clothes'], hint:'Look for two people preparing food together.'},
      {photo:'tv-evening', alt:'A family watching TV', clock:'7:00 PM', action:'watch TV', when:'evening', other:['listen to music','read books'], hint:'Look for a screen and people watching it.'},
      {photo:'read-afternoon', alt:'A boy reading a book', clock:'4:00 PM', action:'read books', when:'afternoon', other:['watch TV','listen to music'], hint:'Look at what the boy is holding and where he is looking.'},
      {photo:'music-noon', alt:'A girl wearing headphones', clock:'12:00 PM', action:'listen to music', when:'noon', other:['read books','watch TV'], hint:'Look at what the girl is wearing over her ears.'}
    ];
    const total = rounds.length;
    let mode = 'team';
    let round = 0;
    let score = 0;
    let step = 'ready';
    let attempts = 0;
    let selected = {};
    let answerMatched = false;

    shell(heading('UNIT 14 · GAME','Miming game') +
      `<section class="mime-layout" id="mime-game" lang="en"></section>
      <div class="page-bottom"><a href="${link('')}">‹ Về Unit 14</a><button type="button" class="sound-toggle" data-language="en" lang="en" aria-pressed="${!muted}">Sound ${muted ? 'off' : 'on'}</button></div>`,'game');
    const area = document.querySelector('#mime-game');

    function modeButtons() {
      return `<div class="mime-modes" role="group" aria-label="Game mode">
        <button class="quiet-button" type="button" data-mode="team" aria-pressed="${mode==='team'}">Team mode</button>
        <button class="quiet-button" type="button" data-mode="solo" aria-pressed="${mode==='solo'}">Solo mode</button>
      </div>`;
    }

    function question(card) {
      const picture = mode === 'solo' || attempts > 0;
      const answers = [...card.other];
      answers.splice((round + 1) % 3, 0, card.action);
      const actionOptions = answers.map(value => radio('action', value, value)).join('');
      const timeOptions = Object.entries(times).map(([key,label]) => radio('when',key,label)).join('');
      return `<form class="mime-form" id="mime-form">
        <section class="mime-clue ${picture ? 'with-picture' : ''}">
          ${picture ? timedPicture(card.photo,card.alt,card.clock) : `<span class="clock standalone-clock">${card.clock}</span>`}
          <div><p class="mime-eyebrow">${picture ? 'PICTURE CLUE' : 'WATCH THE MIME'}</p><h2 tabindex="-1">What are they doing?</h2><p>Choose the activity and the time of day.</p></div>
        </section>
        <fieldset><legend>1. Choose the activity</legend><div class="options mime-options">${actionOptions}</div></fieldset>
        <fieldset><legend>2. Choose the time</legend><div class="options mime-options time-options">${timeOptions}</div></fieldset>
        ${attempts ? `<p class="mime-hint" role="status" tabindex="-1">${card.hint} Check the time on the clock, too.</p>` : ''}
        <button type="submit" class="primary">Check answer</button><p class="mime-missing" role="status"></p>
      </form>`;
    }

    function panel() {
      if (round === total) {
        return `<div class="mime-finish"><strong>${score}/${total}</strong><h2 tabindex="-1">Game complete!</h2><p>You matched ${score} of ${total} activities with the right time.</p><button class="primary" type="button" data-action="reset">Play again</button></div>`;
      }
      const card = rounds[round];
      if (step === 'answer') {
        const title = answerMatched ? (attempts ? 'Well done!' : 'Excellent!') : 'Read the answer!';
        return `<div class="mime-answer ${answerMatched ? 'good' : 'bad'}">
          ${timedPicture(card.photo,card.alt,card.clock)}
          <div><h2 tabindex="-1">${title}</h2><p>I ${card.action} ${times[card.when]}.</p><button type="button" class="primary" data-action="next">${round+1 === total ? 'See score' : 'Next round'}</button></div>
        </div>`;
      }
      if (step === 'guess') return question(card);
      if (step === 'secret') {
        return `<div class="mime-answer secret-card">${timedPicture(card.photo,card.alt,card.clock)}
          <div><p class="mime-eyebrow">SECRET CARD</p><h2 tabindex="-1">${card.action}</h2><p>Mime the action for your team.</p><button class="primary" type="button" data-action="guess">Hide card and guess</button></div></div>`;
      }
      return `<div class="mime-ready"><p class="mime-eyebrow">TEAM MODE</p><h2 tabindex="-1">Ready to mime?</h2><p>Let one player see the secret card. Everyone else looks away.</p><button class="primary" type="button" data-action="secret">Show secret card</button></div>`;
    }

    function render(focus) {
      area.innerHTML = `<section class="mime-board">${modeButtons()}<div class="mime-meter" role="status"><span>Round ${Math.min(round+1,total)} of ${total}</span><span>Score ${score}</span></div>
        <progress max="${total}" value="${round}" aria-label="Rounds completed"></progress>${panel()}</section>
        <aside class="mime-guide"><img src="${asset('hero.webp')}" alt="" width="1152" height="768"><div><h2>How to play</h2><p>${mode==='team' ? 'One player mimes. The team guesses the activity and uses the clock to choose the time.' : 'Look at each picture and use the clock to match the action with the time.'}</p></div></aside>`;
      if (step === 'guess' && attempts) {
        for (const input of area.querySelectorAll('form input[type="radio"]')) {
          input.checked = selected[input.name] === input.value;
        }
      }
      if (focus) area.querySelector(focus)?.focus();
    }

    function clearRound() {
      step = mode === 'team' ? 'ready' : 'guess';
      attempts = 0;
      selected = {};
      answerMatched = false;
      document.querySelector('#effects').replaceChildren();
    }

    area.addEventListener('click', event => {
      const control = event.target.closest('[data-mode], [data-action]');
      if (!control) return;
      if (control.dataset.mode) {
        if (control.dataset.mode === mode) return;
        mode = control.dataset.mode;
        score = round = 0;
        clearRound();
        render('[data-mode="'+mode+'"]');
        return;
      }
      const action = control.dataset.action;
      if (action === 'reset' || action === 'next') {
        if (action === 'reset') score = round = 0;
        else if (++round === total) progress('game',true);
        clearRound();
      } else {
        step = action;
      }
      render('.mime-board h2');
    });

    area.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(event.target);
      selected = Object.fromEntries(data);
      if (!selected.action || !selected.when) {
        area.querySelector('.mime-missing').textContent = 'Choose an activity and a time first.';
        area.querySelector(`[name="${!selected.action ? 'action' : 'when'}"]`)?.focus();
        return;
      }
      const card = rounds[round];
      const good = selected.action === card.action && selected.when === card.when;
      if (good) {
        score++;
        answerMatched = true;
        step = 'answer';
      } else if (attempts) {
        step = 'answer';
      } else {
        attempts++;
      }
      render(step === 'guess' ? '.mime-hint' : '.mime-answer h2');
      const message = good ? (attempts ? 'Well done!' : 'Excellent!') : step === 'guess' ? 'Look at the clue!' : 'Read the answer!';
      showFeedback(good,message);
    });
    render();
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
    document.title = (activities[route]?.title || (route === 'game' ? 'Miming game' : 'Unit 14 · Daily activities')) + ' · Mrs Trang’s English';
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
    try { localStorage.setItem('mrs-trang-unit14-effects',muted ? 'off' : 'on'); } catch {}
  });
  if (isPreview) window.addEventListener('hashchange',() => routePage(true));
  window.addEventListener('pagehide', () => {
    stopAudio();
    if (cue) cue.pause();
  });
  routePage();
})();
