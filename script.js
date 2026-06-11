// ── TAB SWITCHING ──────────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ── FOCUS TIMER ────────────────────────────────────────────────
(function () {
  const CIRCUMFERENCE = 2 * Math.PI * 88; // r=88
  let totalSeconds = 25 * 60;
  let remaining = totalSeconds;
  let running = false;
  let interval = null;
  let sessions = 0;

  const display = document.getElementById('clock-display');
  const ring = document.getElementById('ring');
  const startBtn = document.getElementById('start-btn');
  const resetBtn = document.getElementById('reset-btn');
  const sessionCount = document.getElementById('session-count');
  const sessionDots = document.getElementById('session-dots');

  ring.style.strokeDasharray = CIRCUMFERENCE;

  function render() {
    const m = Math.floor(remaining / 60).toString().padStart(2, '0');
    const s = (remaining % 60).toString().padStart(2, '0');
    display.textContent = `${m}:${s}`;
    const progress = remaining / totalSeconds;
    ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
    // color shifts to green during break modes
    ring.style.stroke = totalSeconds === 25 * 60 ? '#7c6fff' : '#00ff88';
  }

  function updateDots() {
    sessionDots.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const d = document.createElement('div');
      d.className = 'dot' + (i < sessions % 4 || (sessions > 0 && sessions % 4 === 0) ? ' filled' : '');
      sessionDots.appendChild(d);
    }
    // refresh filled state properly
    sessionDots.querySelectorAll('.dot').forEach((d, i) => {
      d.className = 'dot' + (i < sessions % 4 ? ' filled' : '');
    });
  }

  function tick() {
    if (remaining <= 0) {
      clearInterval(interval);
      running = false;
      startBtn.textContent = 'Start';
      if (totalSeconds === 25 * 60) {
        sessions++;
        sessionCount.textContent = sessions;
        updateDots();
      }
      playBeep();
      return;
    }
    remaining--;
    render();
  }

  startBtn.addEventListener('click', () => {
    if (running) {
      clearInterval(interval);
      running = false;
      startBtn.textContent = 'Start';
    } else {
      interval = setInterval(tick, 1000);
      running = true;
      startBtn.textContent = 'Pause';
    }
  });

  resetBtn.addEventListener('click', () => {
    clearInterval(interval);
    running = false;
    startBtn.textContent = 'Start';
    remaining = totalSeconds;
    render();
  });

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      clearInterval(interval);
      running = false;
      startBtn.textContent = 'Start';
      totalSeconds = parseInt(btn.dataset.minutes) * 60;
      remaining = totalSeconds;
      render();
    });
  });

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.3, 0.6].forEach(offset => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 660;
        gain.gain.setValueAtTime(0.3, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.25);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.25);
      });
    } catch {}
  }

  render();
  updateDots();
})();

// ── ASCII ART ──────────────────────────────────────────────────
(function () {
  // 5-row bitmap font (characters 0-9, A-Z, space)
  const FONT = {
    ' ': ['   ','   ','   ','   ','   '],
    'A': [' █ ','█ █','███','█ █','█ █'],
    'B': ['██ ','█ █','██ ','█ █','██ '],
    'C': [' ██','█  ','█  ','█  ',' ██'],
    'D': ['██ ','█ █','█ █','█ █','██ '],
    'E': ['███','█  ','██ ','█  ','███'],
    'F': ['███','█  ','██ ','█  ','█  '],
    'G': [' ██','█  ','█ █','█ █',' ██'],
    'H': ['█ █','█ █','███','█ █','█ █'],
    'I': ['███',' █ ',' █ ',' █ ','███'],
    'J': ['███','  █','  █','█ █',' █ '],
    'K': ['█ █','█ █','██ ','█ █','█ █'],
    'L': ['█  ','█  ','█  ','█  ','███'],
    'M': ['█ █','███','█ █','█ █','█ █'],
    'N': ['█ █','██ █','█ █','█ ██','█ █'],
    'O': [' █ ','█ █','█ █','█ █',' █ '],
    'P': ['██ ','█ █','██ ','█  ','█  '],
    'Q': [' █ ','█ █','█ █','█ ██',' ███'],
    'R': ['██ ','█ █','██ ','█ █','█ █'],
    'S': [' ██','█  ',' █ ','  █','██ '],
    'T': ['███',' █ ',' █ ',' █ ',' █ '],
    'U': ['█ █','█ █','█ █','█ █',' █ '],
    'V': ['█ █','█ █','█ █',' █ ',' █ '],
    'W': ['█ █','█ █','█ █','███','█ █'],
    'X': ['█ █',' █ ',' █ ',' █ ','█ █'],
    'Y': ['█ █','█ █',' █ ',' █ ',' █ '],
    'Z': ['███','  █',' █ ','█  ','███'],
    '0': [' █ ','█ █','█ █','█ █',' █ '],
    '1': [' █ ','██ ',' █ ',' █ ','███'],
    '2': [' █ ','█ █','  █',' █ ','███'],
    '3': ['██ ','  █',' █ ','  █','██ '],
    '4': ['█ █','█ █','███','  █','  █'],
    '5': ['███','█  ','██ ','  █','██ '],
    '6': [' █ ','█  ','██ ','█ █',' █ '],
    '7': ['███','  █',' █ ',' █ ',' █ '],
    '8': [' █ ','█ █',' █ ','█ █',' █ '],
    '9': [' █ ','█ █',' ██','  █',' █ '],
    '!': [' █ ',' █ ',' █ ','   ',' █ '],
    '?': [' █ ','█ █','  █',' █ ','   '],
  };

  const SHADOW_OFFSET = ['░','▒'];

  const input = document.getElementById('ascii-input');
  const output = document.getElementById('ascii-output');
  const copyBtn = document.getElementById('copy-ascii');
  let currentStyle = 'block';
  let currentColor = 'green';

  function renderAscii(text, style) {
    const chars = text.toUpperCase().split('').map(c => FONT[c] || FONT[' ']);
    if (!chars.length) return '';
    const rows = 5;
    let lines = [];
    for (let r = 0; r < rows; r++) {
      lines.push(chars.map(c => c[r]).join(' '));
    }
    if (style === 'shadow') {
      return lines.map((line, i) => {
        if (i < rows - 1) return line;
        return line.replace(/█/g, '▀');
      }).join('\n') + '\n' + lines[rows-1].replace(/█/g, '░').replace(/ /g, ' ');
    }
    if (style === 'thin') {
      return lines.map(l => l.replace(/█/g, '│').replace(/ /g, '·')).join('\n');
    }
    return lines.join('\n');
  }

  function update() {
    const text = input.value || 'HELLO';
    output.textContent = renderAscii(text, currentStyle);
  }

  input.addEventListener('input', update);

  document.querySelectorAll('.style-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentStyle = btn.dataset.style;
      update();
    });
  });

  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentColor = btn.dataset.color;
      output.className = 'ascii-output color-' + currentColor;
    });
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(output.textContent).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => copyBtn.textContent = 'Copy', 1500);
    });
  });

  update();
})();

// ── WORDLE ─────────────────────────────────────────────────────
(function () {
  const WORDS = [
    'about','above','abuse','actor','acute','admit','adopt','adult','after','again',
    'agent','agree','ahead','alarm','album','alert','alien','align','alike','alive',
    'alley','allow','alone','along','alter','angel','anger','angle','angry','anime',
    'ankle','annex','antic','anvil','apart','apple','apply','arena','argue','arise',
    'armor','army','aroma','arose','array','aside','asked','asset','atlas','attic',
    'audio','audit','aught','avail','avoid','awake','award','awful','basic','basin',
    'basis','batch','beach','beard','beast','began','begin','being','below','bench',
    'billy','black','blade','blame','bland','blank','blast','blaze','bleat','bleed',
    'blend','bless','blind','block','blood','bloom','blown','blues','blunt','blurb',
    'board','boast','bonus','boost','booth','bound','brace','braid','brain','brand',
    'brave','bread','break','breed','brick','bride','brief','bring','brisk','broad',
    'broke','brook','brown','brows','brush','buddy','build','built','burst','buyer',
    'cabin','cable','camel','candy','carry','catch','cause','chain','chair','chaos',
    'charm','chase','check','cheek','chess','chest','chief','child','chime','chirp',
    'chord','chuck','churn','civic','civil','claim','clamp','clang','clank','clash',
    'clasp','class','clean','clear','clerk','click','cliff','climb','cling','clock',
    'clone','close','cloth','cloud','clown','coach','coast','color','comic','comma',
    'coral','core','could','count','court','cover','crack','craft','crane','crash',
    'crawl','creed','creek','crime','crisp','cross','crowd','crown','cruel','crush',
    'crust','curve','cycle','daily','dance','daunt','dealt','death','debug','delay',
    'delve','demon','dense','depot','depth','derby','dirty','disco','dodge','doing',
    'doubt','dough','draft','drain','drama','drank','drawl','dream','dress','dried',
    'drift','drink','drive','drone','drove','drum ','dryer','duvet','dwarf','dwell',
    'eagle','early','earth','eight','elite','empty','ended','enemy','enjoy','enter',
    'equal','error','event','every','exact','extra','fable','faced','faint','faith',
    'false','fancy','fatal','fault','feast','fetch','field','fiery','fifty','fight',
    'final','first','fixed','flame','flank','flash','flask','fleet','flesh','float',
    'flood','floor','flour','flown','fluid','flush','focus','force','forge','forte',
    'forum','found','frame','frank','fraud','fresh','front','frost','froze','fruit',
    'fully','funny','gains','ghost','given','gland','glass','glide','gloom','glory',
    'gloss','going','grace','grade','grain','grand','grant','grape','grasp','grass',
    'grave','graze','great','green','greet','grief','grime','grind','groan','grout',
    'grove','growl','grown','gruel','guard','guide','guild','guilt','guile','gusto',
    'happy','harsh','haven','heart','heavy','hence','hinge','hippo','hoist','holly',
    'honor','hopeful','horse','hotel','house','human','humid','hurry','hyper','ideal',
    'image','inbox','indie','inner','input','inter','intro','issue','ivory','jelly',
    'jewel','joint','joust','judge','juice','juicy','jumbo','jumpy','kayak','keyed',
    'knock','known','label','lance','large','laser','latch','later','laugh','layer',
    'learn','lease','ledge','legal','level','light','limit','linen','liver','local',
    'lodge','logic','loopy','lover','lower','lucky','lunar','lyric','magic','major',
    'maker','manor','maple','march','marsh','match','maxim','mayor','media','mercy',
    'merge','metal','micro','might','minor','minus','model','money','month','moral',
    'mossy','motel','mount','mourn','mouth','movie','muddy','music','muted','naive',
    'nasty','natal','naval','nerve','never','night','ninja','noble','noise','north',
    'noted','novel','nurse','nymph','occur','ocean','offer','often','opera','order',
    'other','outer','owned','oxide','ozone','paced','paint','pansy','paper','party',
    'patch','pause','peace','pedal','penny','perch','phase','phone','photo','piano',
    'pinch','pixel','place','plaid','plain','plank','plant','plate','plaza','plead',
    'pluck','plumb','plume','plump','plunge','point','poker','polar','porky','power',
    'press','price','pride','prime','print','prize','probe','prose','proud','prove',
    'proxy','pulse','punch','pupil','pylon','queen','query','quest','queue','quick',
    'quiet','quota','quote','radar','raise','rally','ranch','range','rapid','ratio',
    'reach','realm','rebel','recut','refer','reign','relax','renew','repay','reply',
    'repot','rerun','reset','reuse','revel','ridge','risky','rival','river','rivet',
    'roast','robot','rocky','rouge','rough','round','route','royal','rugby','ruler',
    'rumor','rural','rusty','saint','salad','sales','sandy','sauce','scald','scale',
    'scamp','scant','scare','scarf','scene','scope','score','scout','scowl','scram',
    'scrap','screw','seize','serve','setup','seven','shade','shake','shall','shame',
    'shape','share','sharp','shelf','shell','shift','shine','shiny','shock','shoot',
    'shore','short','shout','shove','shown','siege','sight','sigma','silly','since',
    'sixth','skill','skimp','skirt','slant','slate','slave','sleep','sleet','slice',
    'slide','slope','slosh','slump','small','smart','smash','smear','smile','smirk',
    'smite','smoke','snack','snail','snake','solar','solid','solve','sound','south',
    'spark','speak','speed','spend','spicy','spill','spine','spite','split','spoke',
    'spoon','sport','spout','spray','squad','squat','stack','staff','stage','stain',
    'stair','stake','stale','stall','stamp','stand','start','state','stays','steam',
    'steel','steep','steer','stern','stick','stiff','still','stock','stoic','stoke',
    'stone','stood','store','storm','story','stout','stove','strap','stray','strut',
    'study','style','sugar','suite','surge','swamp','swear','sweep','sweet','swept',
    'swill','swing','swoop','sword','swore','sworn','synth','table','taste','teach',
    'tense','terms','test','theme','there','these','thick','thing','think','third',
    'thorn','those','three','threw','throw','thrum','thunk','tidal','tiger','tight',
    'timer','tithe','title','today','token','tonal','torch','total','touch','tough',
    'toxic','track','trade','trail','train','trait','tramp','trash','trawl','tread',
    'treat','trend','trial','tribe','trick','tried','trove','truce','truck','truly',
    'trump','trunk','trust','truth','tulip','twice','twirl','twist','tying','ultra',
    'under','unfit','union','unite','unmet','until','upper','upset','urban','usage',
    'usual','utter','vague','valid','valor','valve','vault','vigor','viral','virus',
    'visit','visor','vital','vivid','vocal','voice','voter','waltz','waste','watch',
    'water','weary','weave','wedge','weird','wheat','wheel','where','which','while',
    'whirl','white','whole','whose','wield','windy','witch','witty','woman','women',
    'world','worry','worse','worst','worth','would','wound','wrath','write','wrong',
    'yacht','yearn','yield','young','youth','zebra','zonal',
  ].map(w => w.trim()).filter(w => w.length === 5);

  const KEYBOARD_ROWS = [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['Enter','Z','X','C','V','B','N','M','⌫'],
  ];

  let secret = '';
  let currentRow = 0;
  let currentCol = 0;
  let gameOver = false;
  let guesses = [];
  let keyStates = {};

  const board = document.getElementById('wordle-board');
  const keyboard = document.getElementById('wordle-keyboard');
  const message = document.getElementById('wordle-message');
  const newGameBtn = document.getElementById('new-game-btn');
  const streakEl = document.getElementById('streak');
  const winsEl = document.getElementById('wins');

  let stats = JSON.parse(localStorage.getItem('wordle-stats') || '{"streak":0,"wins":0}');
  streakEl.textContent = stats.streak;
  winsEl.textContent = stats.wins;

  function newGame() {
    secret = WORDS[Math.floor(Math.random() * WORDS.length)].toUpperCase();
    currentRow = 0; currentCol = 0; gameOver = false;
    guesses = Array.from({length: 6}, () => Array(5).fill(''));
    keyStates = {};
    message.textContent = '';
    newGameBtn.style.display = 'none';
    buildBoard();
    buildKeyboard();
  }

  function buildBoard() {
    board.innerHTML = '';
    for (let r = 0; r < 6; r++) {
      const row = document.createElement('div');
      row.className = 'wordle-row';
      row.id = `row-${r}`;
      for (let c = 0; c < 5; c++) {
        const cell = document.createElement('div');
        cell.className = 'wordle-cell';
        cell.id = `cell-${r}-${c}`;
        row.appendChild(cell);
      }
      board.appendChild(row);
    }
  }

  function buildKeyboard() {
    keyboard.innerHTML = '';
    KEYBOARD_ROWS.forEach(row => {
      const rowEl = document.createElement('div');
      rowEl.className = 'kb-row';
      row.forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'kb-key' + (key.length > 1 ? ' wide' : '');
        btn.textContent = key;
        btn.dataset.key = key;
        btn.addEventListener('click', () => handleKey(key));
        rowEl.appendChild(btn);
      });
      keyboard.appendChild(rowEl);
    });
  }

  function handleKey(key) {
    if (gameOver) return;
    if (key === '⌫' || key === 'Backspace') {
      if (currentCol > 0) {
        currentCol--;
        guesses[currentRow][currentCol] = '';
        const cell = document.getElementById(`cell-${currentRow}-${currentCol}`);
        cell.textContent = '';
        cell.classList.remove('filled');
      }
      return;
    }
    if (key === 'Enter') {
      submitGuess();
      return;
    }
    if (/^[A-Za-z]$/.test(key) && currentCol < 5) {
      guesses[currentRow][currentCol] = key.toUpperCase();
      const cell = document.getElementById(`cell-${currentRow}-${currentCol}`);
      cell.textContent = key.toUpperCase();
      cell.classList.add('filled', 'pop');
      setTimeout(() => cell.classList.remove('pop'), 150);
      currentCol++;
    }
  }

  function submitGuess() {
    if (currentCol < 5) {
      shakeRow(currentRow);
      showMessage('Not enough letters');
      return;
    }
    const guess = guesses[currentRow].join('');
    if (!WORDS.includes(guess.toLowerCase())) {
      shakeRow(currentRow);
      showMessage('Not in word list');
      return;
    }

    const result = scoreGuess(guess);
    revealRow(currentRow, result, guess);
  }

  function scoreGuess(guess) {
    const result = Array(5).fill('absent');
    const secretArr = secret.split('');
    const guessArr = guess.split('');
    // mark correct
    for (let i = 0; i < 5; i++) {
      if (guessArr[i] === secretArr[i]) {
        result[i] = 'correct';
        secretArr[i] = null; guessArr[i] = null;
      }
    }
    // mark present
    for (let i = 0; i < 5; i++) {
      if (guessArr[i] === null) continue;
      const idx = secretArr.indexOf(guessArr[i]);
      if (idx !== -1) {
        result[i] = 'present';
        secretArr[idx] = null;
      }
    }
    return result;
  }

  function revealRow(row, result, guess) {
    const cells = document.querySelectorAll(`#row-${row} .wordle-cell`);
    cells.forEach((cell, i) => {
      setTimeout(() => {
        cell.classList.add('flip');
        setTimeout(() => {
          cell.classList.add(result[i]);
          updateKey(guess[i], result[i]);
        }, 250);
      }, i * 120);
    });

    const delay = 5 * 120 + 300;
    setTimeout(() => {
      if (result.every(r => r === 'correct')) {
        const msgs = ['Genius!','Magnificent!','Impressive!','Splendid!','Great!','Phew!'];
        showMessage(msgs[Math.min(row, msgs.length - 1)]);
        gameOver = true;
        stats.wins++;
        stats.streak++;
        localStorage.setItem('wordle-stats', JSON.stringify(stats));
        streakEl.textContent = stats.streak;
        winsEl.textContent = stats.wins;
        newGameBtn.style.display = '';
      } else {
        currentRow++;
        currentCol = 0;
        if (currentRow >= 6) {
          gameOver = true;
          showMessage(secret);
          stats.streak = 0;
          localStorage.setItem('wordle-stats', JSON.stringify(stats));
          streakEl.textContent = stats.streak;
          newGameBtn.style.display = '';
        }
      }
    }, delay);
  }

  function updateKey(letter, state) {
    const priority = { correct: 3, present: 2, absent: 1 };
    if ((priority[state] || 0) > (priority[keyStates[letter]] || 0)) {
      keyStates[letter] = state;
      const btn = keyboard.querySelector(`[data-key="${letter}"]`);
      if (btn) {
        btn.classList.remove('correct','present','absent');
        btn.classList.add(state);
      }
    }
  }

  function shakeRow(row) {
    const cells = document.querySelectorAll(`#row-${row} .wordle-cell`);
    cells.forEach(c => {
      c.classList.add('shake');
      setTimeout(() => c.classList.remove('shake'), 400);
    });
  }

  function showMessage(text) {
    message.textContent = text;
    setTimeout(() => {
      if (message.textContent === text && !gameOver) message.textContent = '';
    }, 2000);
  }

  document.addEventListener('keydown', e => {
    if (document.querySelector('#tab-wordle.active')) {
      if (e.key === 'Backspace') handleKey('Backspace');
      else if (e.key === 'Enter') handleKey('Enter');
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key);
    }
  });

  newGameBtn.addEventListener('click', newGame);

  newGame();
})();
