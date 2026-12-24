(() => {
  const mount = document.querySelector('#app');
  const root = mount.dataset.base;
  const isPreview = mount.dataset.preview === 'yes';
  const embedded = typeof UNIT12_ASSETS === 'undefined' ? {} : UNIT12_ASSETS;
  const asset = name => embedded[name] || root + 'assets/' + name;
  const routes = ['', 'lesson1', 'lesson2', 'lesson3', 'lesson1/part4', 'lesson1/part5', 'lesson2/part4', 'lesson2/part5', 'lesson3/part4', 'lesson3/part5', 'game'];
  const link = route => isPreview ? '#' + (route || 'unit12') : root + (route ? route + (route.includes('/part') ? '.html' : '/index.html') : 'index.html');
  const storageKey = 'mrs-trang-unit12-complete';
  const flags = new Set();
  try {
    for (const route of JSON.parse(localStorage.getItem(storageKey) || '[]')) flags.add(route);
  } catch { /* The lesson still works when storage is unavailable. */ }

  const lessons = [
    { subtitle: 'What does your mother do?', topic: 'Tên nghề nghiệp', photo: 'teacher.webp' },
    { subtitle: 'Where does she work?', topic: 'Nơi làm việc', photo: 'hospital.webp' },
    { subtitle: 'My family and their jobs', topic: 'Đọc và viết', photo: 'factory.webp' }
  ];
  const activities = {
    'lesson1/part4': { title: 'Listen and tick or cross', page: 13, instruction: 'Nghe và chọn ✓ nếu nghề nghiệp khớp tranh, hoặc ✗ nếu khác.', track: '13', duration: '0:50', segments: [[12.34,19.9],[20.78,28.36],[29.45,37.82],[38.76,46]] },
    'lesson1/part5': { title: 'Look, complete and read', page: 13, instruction: 'Nhìn tranh, điền vào chỗ trống rồi đọc hội thoại.' },
    'lesson2/part4': { title: 'Listen and tick', page: 15, instruction: 'Nghe và chọn tranh A hoặc B chỉ đúng nơi làm việc.', track: '17', duration: '0:43', segments: [[11.28,24.35],[25.62,38.84]] },
    'lesson2/part5': { title: 'Look, complete and read', page: 15, instruction: 'Nhìn tranh, hoàn thành hai hội thoại về nghề nghiệp và nơi làm việc.' },
    'lesson3/part4': { title: 'Read and complete', page: 17, instruction: 'Đọc đoạn văn và điền nghề nghiệp, nơi làm việc của bố và mẹ vào bảng.' },
    'lesson3/part5': { title: 'Let’s write', page: 17, instruction: 'Giới thiệu hai người thân, nghề nghiệp và nơi làm việc của họ. Điền cả a hoặc an trước tên nghề.' }
  };
  const gameCards = [
    { clue:'He works on a farm.', hint:'He grows rice.', scene:'farm', alt:'A rice field with a basket beside the path', options:['worker','farmer','actor'], answer:'farmer', sentence:'He’s a farmer. He works on a farm.', image:'farm.webp' },
    { clue:'She works at a primary school.', hint:'She teaches children.', scene:'school', alt:'A classroom with small desks and a chalkboard', options:['teacher','nurse','office worker'], answer:'teacher', sentence:'She’s a teacher. She works at a primary school.', image:'teacher.webp' },
    { clue:'He works at a factory.', hint:'He works with machines.', scene:'factory', alt:'A large workshop with machines and a conveyor belt', options:['actor','farmer','worker'], answer:'worker', sentence:'He’s a worker. He works at a factory.', image:'factory.webp' },
    { clue:'She works at a hospital.', hint:'She takes care of patients.', scene:'hospital', alt:'A hospital room with a bed and a monitor', options:['teacher','nurse','office worker'], answer:'nurse', sentence:'She’s a nurse. She works at a hospital.', image:'hospital.webp' },
    { clue:'She works in an office.', hint:'She works at a desk and uses a computer.', scene:'office', alt:'An office with computers, desks and folders', options:['office worker','nurse','teacher'], answer:'office worker', sentence:'She’s an office worker. She works in an office.', image:'office-worker.webp' },
    { clue:'He works in a theatre.', hint:'He plays a character on stage.', scene:'theatre', alt:'An empty stage with curtains and seats', options:['policeman','worker','actor'], answer:'actor', sentence:'He’s an actor. He works in a theatre.', image:'actor.webp' },
    { clue:'He works at a police station.', hint:'He wears a uniform and helps keep people safe.', scene:'police', alt:'A police car outside a station', options:['farmer','policeman','actor'], answer:'policeman', sentence:'He’s a policeman. He works at a police station.', image:'policeman.webp' }
  ];
  const marks = { good: '✓', bad: '✕', play: '▶', pause: '❚❚' };
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  let stopAudio = () => {};
  let cue;
  let muted = false;
  try { muted = localStorage.getItem('mrs-trang-unit12-effects') === 'off'; } catch {}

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
        <a class="wordmark" href="${link('')}" aria-label="Mrs Trang’s English, Unit 12">
          <span class="brand-mark" aria-hidden="true">M<span>✦</span></span>
          <span><strong>Mrs Trang’s English</strong><small>GRADE 4 · GLOBAL SUCCESS</small></span>
        </a>
        ${route ? `<a class="head-link" href="${link('')}">‹ Unit 12</a>` : '<span class="term-pill">Học kỳ 2</span>'}
      </div></header>
      <main class="frame main-frame" id="main-content">${inner}</main>
      <footer class="frame site-footer"><span>Mrs Trang’s English</span><span>Tiếng Anh 4 · Unit 12</span></footer>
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
      <div class="hero-copy"><p class="unit-badge"><span aria-hidden="true">✦</span> UNIT 12</p>
      <h1 tabindex="-1">Jobs<span>.</span></h1>
      <p class="hero-question">What does your mother do?</p><p class="hero-desc">Hỏi và đáp về nghề nghiệp, nơi làm việc của người thân.</p>
      <a class="primary hero-cta" href="${link('lesson1/part4')}">Bắt đầu Lesson 1 <span aria-hidden="true">→</span></a></div>
      <img class="hero-art" src="${asset('hero.webp')}" alt="Y tá, nông dân và công nhân trong ngày hội nghề nghiệp" width="900" height="650">
    </section>
    <section class="lessons-area" aria-labelledby="lesson-title">
      <div class="section-head"><h2 id="lesson-title">Chọn bài học</h2><span>3 Lessons · 1 Game</span></div>
      <div class="tiles">${tiles}
        <a class="tile tile-game" href="${link('game')}"><div class="tile-art"><img src="${asset('hero.webp')}" alt="" width="900" height="650"><span aria-hidden="true">✦</span></div>
        <div class="tile-copy"><span class="tile-tag">Game</span><h3>Guessing game</h3><p>Đoán nghề qua nơi làm việc</p><span class="tile-go">Chơi ngay <b aria-hidden="true">→</b></span></div></a>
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
    shell(heading('UNIT 12 · JOBS', 'Lesson ' + num, lessons[num-1].subtitle) + `<div class="lesson-list">${tabs}</div>`, lesson);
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
    const questions = [
      ['teacher.webp','Cô giáo đang chỉ bảng','farmer',false],
      ['policeman.webp','Cảnh sát mặc đồng phục xanh','policeman',true],
      ['office-worker.webp','Nhân viên làm việc bên máy tính','office worker',true],
      ['actor.webp','Diễn viên đứng trên sân khấu','farmer',false]
    ];
    const cards = questions.map(([image,alt], i) => {
      const n = i + 1;
      const body = picture(image,alt) + `<div class="options yes-no">${radio('q'+n,'true','<span aria-hidden="true">✓</span> Tick')}${radio('q'+n,'false','<span aria-hidden="true">✕</span> Cross')}</div>`;
      return activityCard(n,{head:audioButton(n),body});
    }).join('');
    return { html: `<div class="activity-grid four">${cards}</div>`, keys: questions.map(([, , heard, yes], i) => ({ name:'q'+(i+1), valid:[String(yes)], answer:(yes ? '✓' : '✕') + ' · ' + heard })) };
  }

  function listening2() {
    const scenes = [
      [['nursing-home.webp','Người cao tuổi ngồi trong phòng sinh hoạt'],['hospital.webp','Y tá chăm sóc người bệnh đang nằm trên giường bệnh']],
      [['farm.webp','Người đàn ông làm việc ngoài ruộng lúa'],['factory.webp','Người đàn ông làm việc bên máy trong nhà xưởng']]
    ];
    const cards = scenes.map((options, i) => {
      const n = i+1;
      const body = `<div class="options image-options">${options.map(([image,alt],j) => {
        const letter = j ? 'B' : 'A';
        return radio('q'+n,letter,picture(image,alt)+`<span class="option-letter">${letter}</span>`,'photo-option');
      }).join('')}</div>`;
      return activityCard(n,{head:audioButton(n),body});
    }).join('');
    return { html: `<div class="activity-grid two">${cards}</div>`, keys:[{name:'q1',valid:['B'],answer:'B · a hospital'},{name:'q2',valid:['B'],answer:'B · a factory'}] };
  }

  function blank(name, size = 'medium', detail = name) {
    return `<label class="blank ${size}"><span class="sr-only">${detail}</span><input type="text" name="${name}" aria-label="${detail}" autocomplete="off" spellcheck="false" maxlength="90" placeholder="…"><span class="blank-feedback" lang="en"></span></label>`;
  }

  function fillLesson1() {
    const rows = [
      ['office-worker.webp','Một phụ nữ làm việc bên máy tính',[
        'What does your sister do?', 'She’s an '+blank('Ô 1','long')+'.'
      ]],
      ['actor.webp','Một người đàn ông diễn trên sân khấu',[
        'What does your brother do?', 'He’s '+blank('Ô 2')+'.'
      ]],
      ['policeman.webp','Một người đàn ông mặc đồng phục cảnh sát',[
        'What does your father '+blank('Ô 3','short')+'?', 'He’s '+blank('Ô 4','long')+'.'
      ]],
      ['farmer.webp','Một phụ nữ đội nón và ôm bó lúa',[
        blank('Ô 5','short')+' does your mother do?', blank('Ô 6','long')+'.'
      ]]
    ];
    return fillCards(rows,[
      ['office worker'],['an actor'],['do'],['a policeman'],['What'],['She’s a farmer','She is a farmer']
    ]);
  }

  function fillLesson2() {
    const rows = [
      ['hospital.webp','Y tá đang chăm sóc người bệnh trong bệnh viện',[
        'What does your mother do?', 'She’s a '+blank('Ô 1')+'.',
        'Does she '+blank('Ô 2')+' a nursing home?', 'No, she doesn’t. She works at a hospital.'
      ]],
      ['factory.webp','Công nhân đang làm việc bên máy trong nhà xưởng',[
        'What does your brother do?', 'He’s '+blank('Ô 3')+'.',
        'Where does he '+blank('Ô 4','short')+'?', 'He works '+blank('Ô 5','long')+'.'
      ]]
    ];
    return fillCards(rows,[
      ['nurse'],['work at','work in'],['a worker','a factory worker'],['work'],['at a factory','in a factory']
    ]);
  }

  function fillCards(rows, answers) {
    const cards = rows.map(([image,alt,lines],i) => {
      const n = i+1;
      const dialogue = `<div class="dialogue" lang="en">${lines.map((line,j) => `<p><b class="speaker">${j%2 ? 'B' : 'A'}</b><span>${line}</span></p>`).join('')}</div>`;
      return activityCard(n,{body:picture(image,alt)+dialogue});
    }).join('');
    return { html: `<div class="activity-grid two">${cards}</div>`, keys: answers.map((valid,i) => ({name:'Ô '+(i+1),valid,answer:valid[0],field:true})) };
  }

  function readExercise() {
    const reading = `<section class="read-passage" aria-label="Đoạn văn"><div lang="en"><h2>My family</h2><p>Look at the photo of my family. This is my mother. She is a nurse. She works at a nursing home. This is my father. He is a worker. He works at a factory. This is me. I am a pupil. I study at a primary school.</p></div><img src="${asset('hero.webp')}" alt="" width="600" height="400"></section>`;
    const table = `<fieldset class="exercise jobs-table-card"><legend class="sr-only">Điền bảng nghề nghiệp và nơi làm việc</legend><table class="jobs-table" lang="en">
      <thead><tr><th scope="col">Family member</th><th scope="col">What does he / she do?</th><th scope="col">Where does he / she work?</th></tr></thead>
      <tbody><tr><th scope="row">His mother</th><td>${blank('Ô 1','long','Ô 1 · Nghề của mẹ')}</td><td>${blank('Ô 2','long','Ô 2 · Nơi mẹ làm việc')}</td></tr>
      <tr><th scope="row">His father</th><td>${blank('Ô 3','long','Ô 3 · Nghề của bố')}</td><td>${blank('Ô 4','long','Ô 4 · Nơi bố làm việc')}</td></tr></tbody>
    </table></fieldset>`;
    const answers = [
      ['a nurse','nurse'],
      ['at a nursing home','in a nursing home','a nursing home','nursing home'],
      ['a worker','worker','a factory worker','factory worker'],
      ['at a factory','in a factory','a factory','factory']
    ];
    return { html:reading+table, keys:answers.map((valid,i) => ({name:'Ô '+(i+1),valid,answer:valid[0],field:true})) };
  }

  function writeExercise() {
    const labels = ['Người thân dùng she','Nghề của người thân thứ nhất','Nơi làm việc của người thân thứ nhất','Người thân dùng he','Nghề của người thân thứ hai','Nơi làm việc của người thân thứ hai'];
    const field = i => `<label class="blank write-blank"><span class="sr-only">${labels[i]}</span><input name="write-${i}" aria-label="${labels[i]}" placeholder="…" type="text" maxlength="90" autocomplete="off"></label>`;
    const checks = ['Em đã giới thiệu hai thành viên trong gia đình.', 'Em đã viết nghề nghiệp và nơi làm việc của mỗi người.', 'Em đã kiểm tra a/an và cách dùng he/she.'];
    return { write: true, html: `<div class="write-grid">
      <section class="write-card"><h2 lang="en">My family and their jobs</h2><div class="writing-lines" lang="en">
      <p>There are four people in my family.</p>
      <p>My ${field(0)} is ${field(1)}. She works ${field(2)}.</p>
      <p>My ${field(3)} is ${field(4)}. He works ${field(5)}.</p>
      <p>My <select name="sibling" aria-label="Brother or sister"><option>brother</option><option>sister</option></select> and I are pupils. We study at school.</p>
      </div><details class="example"><summary>Xem bài mẫu</summary><p lang="en">There are four people in my family. My mother is an office worker. She works in an office. My father is a farmer. He works on a farm. My sister and I are pupils. We study at school.</p></details></section>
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
    shell(heading('UNIT 12 · GAME', 'Guessing game') +
      `<div class="game-layout"><div id="game-board" class="game-board"></div>
      <aside class="game-side"><img src="${asset('hero.webp')}" alt="" width="900" height="650"><div><h2>Cách chơi</h2><p>Nhìn tranh nơi làm việc, đọc manh mối và chọn nghề phù hợp. Nếu đoán sai, em sẽ có thêm gợi ý và được thử một lần nữa. Sau mỗi vòng, đọc to câu mẫu.</p></div></aside></div>
      <div class="page-bottom"><a href="${link('')}">‹ Về Unit 12</a><button type="button" class="sound-toggle" aria-pressed="${!muted}">Hiệu ứng âm thanh: ${muted ? 'Tắt' : 'Bật'}</button></div>`, 'game');
    const board = document.querySelector('#game-board');
    let round = 0;
    let score = 0;
    let clue = false;
    let firstGuess = '';
    let response = null;

    function show() {
      if (round === gameCards.length) {
        board.innerHTML = `<div class="game-end" role="status"><strong>${score}/${gameCards.length}</strong><h2>Hoàn thành trò chơi!</h2><p>Em đoán đúng ${score} nghề ngay lần đầu.</p><button type="button" class="primary" data-game="reset">Chơi lại</button></div>`;
        return;
      }
      const card = gameCards[round];
      const praise = clue ? 'Well done!' : 'Excellent!';
      board.innerHTML = `<div class="game-meter"><span>Vòng ${round+1}/${gameCards.length}</span><span>Điểm ${score}</span></div>
        <progress max="${gameCards.length}" value="${round}" aria-label="Số vòng đã hoàn thành"></progress>
        <section class="job-clue" aria-label="Manh mối">
          <img class="clue-image" src="${asset('clue-'+card.scene+'.webp')}" alt="${escape(card.alt)}" lang="en" width="620" height="400">
          <div class="clue-copy"><span class="clue-tag" lang="en">CLUE</span><h2 lang="en" tabindex="-1">${card.clue}</h2>
            ${clue ? `<p class="clue-hint" lang="en" tabindex="-1">${card.hint}</p>` : ''}
          </div>
        </section>
        ${response === null ? `<form id="game-guess"><fieldset><legend>Đó là nghề gì?</legend>
          <div class="options job-options" lang="en">${card.options.map(job => job === firstGuess ? `<span class="radio-face eliminated" aria-disabled="true">${job} ✕</span>` : radio('job',job,job)).join('')}</div></fieldset>
          ${clue ? '<p class="game-warning" lang="en">Try again with the new clue.</p>' : ''}
          <button type="submit" class="primary">Kiểm tra</button><p role="status" class="game-missing"></p></form>` :
        `<div class="game-reply ${response ? 'good' : 'bad'}" role="status"><div>
          <h2 lang="en">${response ? '✓ '+praise : 'Answer'}</h2><p lang="en">${card.sentence}</p>
          <button type="button" class="primary" data-game="next">${round+1 === gameCards.length ? 'Xem kết quả' : 'Vòng tiếp theo'} →</button>
          </div><img src="${asset(card.image)}" alt="" width="144" height="104"></div>`}
      `;
    }

    function resetRound() {
      clue = false;
      firstGuess = '';
      response = null;
    }
    board.addEventListener('click', event => {
      const control = event.target.closest('[data-game]');
      if (!control) return;
      document.querySelector('#effects').replaceChildren();
      if (control.dataset.game === 'reset') round = score = 0;
      if (control.dataset.game === 'next') round++;
      if (round === gameCards.length) progress('game',true);
      resetRound();
      show();
      board.querySelector('.job-clue h2,[data-game="reset"]')?.focus();
    });

    board.addEventListener('submit', event => {
      event.preventDefault();
      if (response !== null || round >= gameCards.length) return;
      const choice = new FormData(event.target).get('job');
      if (!choice) {
        board.querySelector('.game-missing').textContent = 'Em hãy chọn một nghề.';
        return;
      }
      const correct = choice === gameCards[round].answer;
      if (!correct && !clue) {
        clue = true;
        firstGuess = choice;
      } else {
        if (correct && !clue) score++;
        response = correct;
      }
      show();
      board.querySelector(response === null ? '.clue-hint' : '[data-game="next"]')?.focus();
      showFeedback(correct, correct ? (clue ? 'Well done!' : 'Excellent!') : response === null ? 'Look at the clue!' : 'Read the answer!');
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
    document.title = (activities[route]?.title || (route === 'game' ? 'Guessing game' : 'Unit 12 · Jobs')) + ' · Mrs Trang’s English';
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
    try { localStorage.setItem('mrs-trang-unit12-effects',muted ? 'off' : 'on'); } catch {}
  });
  if (isPreview) window.addEventListener('hashchange',() => routePage(true));
  window.addEventListener('pagehide',() => stopAudio());
  routePage();
})();
