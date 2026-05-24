// === HERO CANVAS ===
const initHeroCanvas = () => {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height;
  const strings = [];
  const NUM_STRINGS = 6;

  const resize = () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
    buildStrings();
  };

  const buildStrings = () => {
    strings.length = 0;
    for (let i = 0; i < NUM_STRINGS; i++) {
      const y = (height / (NUM_STRINGS + 1)) * (i + 1);
      strings.push({
        baseY: y, amplitude: 0,
        freq: 0.013 + i * 0.0015,
        phase: Math.random() * Math.PI * 2,
        speed: 0.018 + Math.random() * 0.018,
        thickness: 0.8 + (NUM_STRINGS - i) * 0.38,
        hue: 42 + i * 4,
        decay: 0.978
      });
    }
  };

  const pluck = (idx) => {
    strings[idx].amplitude = 14 + Math.random() * 10;
    strings[idx].phase = 0;
  };

  let frame = 0;
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    strings.forEach(s => {
      s.amplitude *= s.decay;
      s.phase += s.speed;
      const glow = s.amplitude > 2;
      ctx.beginPath();
      ctx.strokeStyle = `hsl(${s.hue}, 65%, 52%)`;
      ctx.lineWidth = s.thickness;
      if (glow) { ctx.shadowBlur = 10; ctx.shadowColor = `hsl(${s.hue}, 80%, 55%)`; }
      for (let x = 0; x <= width; x += 3) {
        const y = s.baseY + s.amplitude * Math.sin(x * s.freq + s.phase);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (glow) ctx.shadowBlur = 0;
    });
    frame++;
    if (frame % 190 === 0) pluck(Math.floor(Math.random() * NUM_STRINGS));
    requestAnimationFrame(draw);
  };

  window.addEventListener('resize', resize);
  resize();
  [5, 3, 1, 4].forEach((s, i) => setTimeout(() => pluck(s), 400 + i * 280));
  draw();
};

// === NAV ===
const initNav = () => {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40));
  toggle?.addEventListener('click', () => links.classList.toggle('open'));
  document.querySelectorAll('.nav__link').forEach(l => l.addEventListener('click', () => links.classList.remove('open')));
};

// === TABS ===
const initTabs = () => {
  document.querySelectorAll('.tabs').forEach(tc => {
    tc.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        tc.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        tc.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');
      });
    });
  });
};

// === FRETBOARD ===
const NOTES = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const DEGREE_LABELS = ['R','m2','M2','m3','M3','4','b5','5','m6','M6','m7','M7'];
const OPEN_NOTES = [4, 9, 2, 7, 11, 4]; // E A D G B e (semitones mod 12)
const STRING_NAMES = ['e','B','G','D','A','E'];

const SCALES = {
  major:           [0,2,4,5,7,9,11],
  minor:           [0,2,3,5,7,8,10],
  pentatonic_minor:[0,3,5,7,10],
  blues:           [0,3,5,6,7,10],
  dorian:          [0,2,3,5,7,9,10],
  mixolydian:      [0,2,4,5,7,9,10],
};

const fb = { root: 0, scale: 'major', showDegrees: false };

const dotColor = (interval) => {
  if (interval === 0) return { fill: '#d4a017', text: '#000', ring: true };
  if (interval === 3 || interval === 4) return { fill: '#2a6fcf', text: '#fff', ring: false };
  if (interval === 7) return { fill: '#2a9e60', text: '#fff', ring: false };
  return { fill: '#404060', text: '#aab', ring: false };
};

const drawFretboard = () => {
  const canvas = document.getElementById('fretboard-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const FRETS = 13, STRINGS = 6;
  const CW = 60, CH = 42, PL = 44, PT = 28, PB = 18;
  const W = PL + CW * FRETS, H = PT + CH * (STRINGS - 1) + PB;
  canvas.width = W; canvas.height = H;

  const scaleSet = new Set((SCALES[fb.scale] || SCALES.major).map(i => (fb.root + i) % 12));

  ctx.fillStyle = '#09090f';
  ctx.fillRect(0, 0, W, H);

  // Fret position markers
  [3,5,7,9,12].forEach(f => {
    if (f >= FRETS) return;
    const x = PL + (f - 0.5) * CW;
    const midY = PT + CH * (STRINGS - 1) / 2;
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.beginPath();
    if (f === 12) {
      ctx.arc(x - 10, midY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 10, midY, 7, 0, Math.PI * 2);
    } else {
      ctx.arc(x, midY, 7, 0, Math.PI * 2);
    }
    ctx.fill();
  });

  // Strings
  for (let s = 0; s < STRINGS; s++) {
    const y = PT + s * CH;
    const t = 0.5 + (STRINGS - 1 - s) * 0.42;
    ctx.strokeStyle = `hsl(44, 55%, ${48 + (STRINGS-1-s)*5}%)`;
    ctx.lineWidth = t;
    ctx.beginPath(); ctx.moveTo(PL, y); ctx.lineTo(W - 8, y); ctx.stroke();
  }

  // Frets
  for (let f = 0; f <= FRETS; f++) {
    const x = PL + f * CW;
    ctx.strokeStyle = f === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.13)';
    ctx.lineWidth = f === 0 ? 3 : 1;
    ctx.beginPath(); ctx.moveTo(x, PT - 8); ctx.lineTo(x, PT + CH * (STRINGS-1) + 8); ctx.stroke();
  }

  // Fret numbers
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.font = '10px Inter, sans-serif';
  ctx.textAlign = 'center';
  for (let f = 1; f <= FRETS; f++) {
    ctx.fillText(f, PL + (f - 0.5) * CW, PT - 10);
  }

  // String labels
  ctx.textAlign = 'right';
  ctx.font = 'bold 11px Inter, sans-serif';
  for (let s = 0; s < STRINGS; s++) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillText(STRING_NAMES[s], PL - 7, PT + s * CH + 4);
  }

  // Note dots
  ctx.textAlign = 'center';
  for (let s = 0; s < STRINGS; s++) {
    for (let f = 0; f <= FRETS; f++) {
      const note = (OPEN_NOTES[s] + f) % 12;
      if (!scaleSet.has(note)) continue;
      const interval = (note - fb.root + 12) % 12;
      const col = dotColor(interval);
      const x = f === 0 ? PL - CW * 0.38 : PL + (f - 0.5) * CW;
      const y = PT + s * CH;
      const r = interval === 0 ? 12 : 10;

      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = col.fill; ctx.fill();
      if (col.ring) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.stroke(); }

      const label = fb.showDegrees ? DEGREE_LABELS[interval] : NOTES[note];
      ctx.fillStyle = col.text;
      ctx.font = `bold ${r < 11 ? '8.5' : '9.5'}px Inter, sans-serif`;
      ctx.fillText(label, x, y + 3.5);
    }
  }
};

const initFretboard = () => {
  document.querySelectorAll('#root-btns .note-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#root-btns .note-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      fb.root = +btn.dataset.note;
      drawFretboard();
    });
  });
  document.querySelectorAll('#scale-btns .scale-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#scale-btns .scale-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      fb.scale = btn.dataset.scale;
      drawFretboard();
    });
  });
  document.getElementById('show-notes-btn')?.addEventListener('click', () => {
    fb.showDegrees = false;
    document.getElementById('show-notes-btn').classList.add('active');
    document.getElementById('show-degrees-btn').classList.remove('active');
    drawFretboard();
  });
  document.getElementById('show-degrees-btn')?.addEventListener('click', () => {
    fb.showDegrees = true;
    document.getElementById('show-degrees-btn').classList.add('active');
    document.getElementById('show-notes-btn').classList.remove('active');
    drawFretboard();
  });
  drawFretboard();
};

// === CHORD DIAGRAMS ===
const CHORDS = [
  { name:'C',     type:'major', frets:[-1,3,2,0,1,0], fingers:[0,3,2,0,1,0] },
  { name:'G',     type:'major', frets:[3,2,0,0,0,3],  fingers:[2,1,0,0,0,3] },
  { name:'D',     type:'major', frets:[-1,-1,0,2,3,2],fingers:[0,0,0,1,3,2] },
  { name:'A',     type:'major', frets:[-1,0,2,2,2,0], fingers:[0,0,2,1,3,0] },
  { name:'E',     type:'major', frets:[0,2,2,1,0,0],  fingers:[0,2,3,1,0,0] },
  { name:'F',     type:'major', frets:[1,3,3,2,1,1],  fingers:[1,3,4,2,1,1], barre:{fret:1,from:0,to:5} },
  { name:'B',     type:'major', frets:[-1,2,4,4,4,2], fingers:[0,1,3,3,3,1], barre:{fret:2,from:1,to:5} },
  { name:'Am',    type:'minor', frets:[-1,0,2,2,1,0], fingers:[0,0,2,3,1,0] },
  { name:'Em',    type:'minor', frets:[0,2,2,0,0,0],  fingers:[0,2,3,0,0,0] },
  { name:'Dm',    type:'minor', frets:[-1,-1,0,2,3,1],fingers:[0,0,0,2,3,1] },
  { name:'Bm',    type:'minor', frets:[-1,2,4,4,3,2], fingers:[0,1,3,4,2,1], barre:{fret:2,from:1,to:5} },
  { name:'G7',    type:'dom7',  frets:[3,2,0,0,0,1],  fingers:[3,2,0,0,0,1] },
  { name:'C7',    type:'dom7',  frets:[-1,3,2,3,1,0], fingers:[0,3,2,4,1,0] },
  { name:'D7',    type:'dom7',  frets:[-1,-1,0,2,1,2],fingers:[0,0,0,3,1,2] },
  { name:'E7',    type:'dom7',  frets:[0,2,0,1,0,0],  fingers:[0,2,0,1,0,0] },
  { name:'A7',    type:'dom7',  frets:[-1,0,2,0,2,0], fingers:[0,0,2,0,3,0] },
  { name:'B7',    type:'dom7',  frets:[-1,2,1,2,0,2], fingers:[0,2,1,3,0,4] },
  { name:'Cmaj7', type:'maj7',  frets:[-1,3,2,0,0,0], fingers:[0,3,2,0,0,0] },
  { name:'Fmaj7', type:'maj7',  frets:[-1,-1,3,2,1,0],fingers:[0,0,4,3,2,0] },
  { name:'Gmaj7', type:'maj7',  frets:[3,2,0,0,0,2],  fingers:[3,2,0,0,0,1] },
  { name:'Amaj7', type:'maj7',  frets:[-1,0,2,1,2,0], fingers:[0,0,2,1,3,0] },
  { name:'Emaj7', type:'maj7',  frets:[0,2,1,1,0,0],  fingers:[0,3,1,2,0,0] },
  { name:'Am7',   type:'min7',  frets:[-1,0,2,0,1,0], fingers:[0,0,2,0,1,0] },
  { name:'Em7',   type:'min7',  frets:[0,2,0,0,0,0],  fingers:[0,2,0,0,0,0] },
  { name:'Dm7',   type:'min7',  frets:[-1,-1,0,2,1,1],fingers:[0,0,0,3,2,1], barre:{fret:1,from:3,to:5} },
  { name:'Bm7',   type:'min7',  frets:[-1,2,4,2,3,2], fingers:[0,1,3,1,2,1], barre:{fret:2,from:1,to:5} },
];

const createChordSVG = (chord) => {
  const W = 130, H = 150;
  const pl = 18, pr = 18, pt = 32, pb = 16;
  const iw = W - pl - pr, ih = H - pt - pb;
  const N_STRINGS = 6, N_FRETS = 5;
  const ss = iw / (N_STRINGS - 1);
  const fs = ih / N_FRETS;
  const DOT_R = 9;

  const minFret = Math.min(...chord.frets.filter(f => f > 0));
  const startFret = minFret > 3 ? minFret : 1;
  const showNut = startFret === 1;

  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;

  // Open/muted indicators
  for (let i = 0; i < N_STRINGS; i++) {
    const x = pl + i * ss;
    const f = chord.frets[i];
    if (f === -1) {
      svg += `<text x="${x}" y="${pt - 10}" text-anchor="middle" font-size="12" font-family="Inter,sans-serif" fill="#556" font-weight="600">×</text>`;
    } else if (f === 0) {
      svg += `<circle cx="${x}" cy="${pt - 11}" r="5" fill="none" stroke="#556" stroke-width="1.5"/>`;
    }
  }

  // Nut or start fret label
  if (showNut) {
    svg += `<rect x="${pl - 1}" y="${pt}" width="${iw + 2}" height="4" rx="2" fill="rgba(255,255,255,0.5)"/>`;
  } else {
    svg += `<text x="${pl - 6}" y="${pt + fs * 0.65 + 4}" text-anchor="end" font-size="10" font-family="Inter,sans-serif" fill="#778">${startFret}</text>`;
  }

  // Fret lines
  for (let f = 0; f <= N_FRETS; f++) {
    const y = pt + (showNut ? 4 : 0) + f * fs;
    svg += `<line x1="${pl}" y1="${y}" x2="${pl + iw}" y2="${y}" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>`;
  }

  // String lines
  for (let i = 0; i < N_STRINGS; i++) {
    const x = pl + i * ss;
    const thick = 0.6 + (N_STRINGS - 1 - i) * 0.35;
    svg += `<line x1="${x}" y1="${pt + (showNut ? 4 : 0)}" x2="${x}" y2="${pt + (showNut ? 4 : 0) + N_FRETS * fs}" stroke="rgba(180,150,80,0.55)" stroke-width="${thick}"/>`;
  }

  // Barre
  if (chord.barre) {
    const b = chord.barre;
    const fretPos = b.fret - startFret;
    const y = pt + (showNut ? 4 : 0) + (fretPos - 0.5) * fs;
    const x1 = pl + b.from * ss;
    const x2 = pl + b.to * ss;
    svg += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#d4a017" stroke-width="${DOT_R * 1.8}" stroke-linecap="round" opacity="0.85"/>`;
  }

  // Finger dots
  for (let i = 0; i < N_STRINGS; i++) {
    const f = chord.frets[i];
    if (f <= 0) continue;
    const fretPos = f - startFret;
    const x = pl + i * ss;
    const y = pt + (showNut ? 4 : 0) + (fretPos - 0.5) * fs;
    const isRoot = (chord.name && NOTES.indexOf(chord.name.replace(/[^A-G#b]/g,'')[0]) !== -1);
    svg += `<circle cx="${x}" cy="${y}" r="${DOT_R}" fill="#d4a017"/>`;
    const num = chord.fingers[i];
    if (num > 0) svg += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="9.5" font-family="Inter,sans-serif" fill="#000" font-weight="700">${num}</text>`;
  }

  svg += '</svg>';
  return svg;
};

const initChordLibrary = () => {
  const grid = document.getElementById('chord-grid');
  if (!grid) return;

  CHORDS.forEach(chord => {
    const card = document.createElement('div');
    card.className = 'chord-diagram-card';
    card.dataset.type = chord.type;
    const typeLabels = { major:'Majör', minor:'Minör', dom7:'Dom 7', maj7:'Maj 7', min7:'Min 7' };
    card.innerHTML = `
      <span class="chord-name">${chord.name}</span>
      ${createChordSVG(chord)}
      <span class="chord-type-label">${typeLabels[chord.type] || chord.type}</span>`;
    grid.appendChild(card);
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.chord-diagram-card').forEach(card => {
        const show = filter === 'all' || card.dataset.type === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });
};

// === METRONOME ===
class Metronome {
  constructor() {
    this.ctx = null;
    this.bpm = 80;
    this.playing = false;
    this.nextTime = 0;
    this.beatIdx = 0;
    this.timerID = null;
    this.lookahead = 0.1;
    this.schedInterval = 25;
    this.beatsPerMeasure = 4;
    this.onChordBeat = null;
  }

  getCtx() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    return this.ctx;
  }

  scheduleClick(beat, time) {
    const ctx = this.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = beat === 0 ? 1000 : 600;
    gain.gain.setValueAtTime(beat === 0 ? 0.9 : 0.55, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    osc.start(time); osc.stop(time + 0.1);
  }

  scheduler() {
    const ctx = this.getCtx();
    while (this.nextTime < ctx.currentTime + this.lookahead) {
      const beat = this.beatIdx % this.beatsPerMeasure;
      this.scheduleClick(beat, this.nextTime);
      this.flashBeat(beat);
      this.nextTime += 60 / this.bpm;
      this.beatIdx++;
    }
    this.timerID = setTimeout(() => this.scheduler(), this.schedInterval);
  }

  flashBeat(beat) {
    const dots = document.querySelectorAll('.beat');
    dots.forEach((d, i) => {
      d.classList.remove('active', 'accent');
      if (i === beat) d.classList.add(beat === 0 ? 'accent' : 'active');
    });
    const bpmEl = document.getElementById('metro-bpm');
    bpmEl?.classList.add('tick');
    setTimeout(() => bpmEl?.classList.remove('tick'), 80);
    if (this.onChordBeat) this.onChordBeat();
  }

  start() {
    if (this.playing) return;
    const ctx = this.getCtx();
    ctx.resume();
    this.playing = true;
    this.nextTime = ctx.currentTime + 0.05;
    this.beatIdx = 0;
    this.scheduler();
    const btn = document.getElementById('metro-play');
    if (btn) btn.innerHTML = '&#9646;&#9646; Durdur';
  }

  stop() {
    this.playing = false;
    clearTimeout(this.timerID);
    document.querySelectorAll('.beat').forEach(d => d.classList.remove('active', 'accent'));
    const btn = document.getElementById('metro-play');
    if (btn) btn.innerHTML = '&#9654; Başlat';
  }

  toggle() { this.playing ? this.stop() : this.start(); }

  setBPM(v) {
    this.bpm = Math.max(40, Math.min(220, v));
    const el = document.getElementById('metro-bpm');
    if (el) el.textContent = this.bpm;
    const slider = document.getElementById('bpm-slider');
    if (slider) slider.value = this.bpm;
  }
}

const initMetronome = () => {
  const metro = new Metronome();
  document.getElementById('metro-play')?.addEventListener('click', () => metro.toggle());
  document.getElementById('metro-slower')?.addEventListener('click', () => metro.setBPM(metro.bpm - 5));
  document.getElementById('metro-faster')?.addEventListener('click', () => metro.setBPM(metro.bpm + 5));
  document.getElementById('bpm-slider')?.addEventListener('input', e => metro.setBPM(+e.target.value));
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => metro.setBPM(+btn.dataset.bpm));
  });
  initChordExercise(metro);
};

// === CHORD EXERCISE ===
const CHORD_PROGRESSIONS = {
  pop:     ['Em', 'Am', 'C', 'G'],
  blues:   ['E7', 'A7', 'B7'],
  jazz:    ['Dm7', 'G7', 'Cmaj7'],
  rock:    ['Am', 'F', 'C', 'G'],
  beginner:['G', 'C', 'D'],
};

const initChordExercise = (metro) => {
  const toggle = document.getElementById('chord-ex-toggle');
  const body = document.getElementById('cep-body');
  const progressionSel = document.getElementById('cep-progression');
  const beatBtns = document.querySelectorAll('.cep-beat-btn');
  const currentSvg = document.getElementById('cep-current-svg');
  const nextSvg = document.getElementById('cep-next-svg');
  const currentName = document.getElementById('cep-current-name');
  const nextName = document.getElementById('cep-next-name');
  const progressBar = document.getElementById('cep-progress-bar');

  const state = {
    active: false,
    progression: 'pop',
    beatsPerChord: 4,
    chordIdx: 0,
    beatCount: 0,
  };

  const getChordObj = (name) => CHORDS.find(c => c.name === name);

  const renderChord = (container, nameEl, chordName) => {
    const chord = getChordObj(chordName);
    if (!chord) { container.innerHTML = ''; nameEl.textContent = chordName; return; }
    container.innerHTML = createChordSVG(chord);
    nameEl.textContent = chord.name;
  };

  const updateDisplay = () => {
    const prog = CHORD_PROGRESSIONS[state.progression] || CHORD_PROGRESSIONS.pop;
    const cur = prog[state.chordIdx % prog.length];
    const nxt = prog[(state.chordIdx + 1) % prog.length];
    renderChord(currentSvg, currentName, cur);
    renderChord(nextSvg, nextName, nxt);
    document.getElementById('cep-next-svg')?.closest('.cep-chord-slot')?.classList.add('has-chord');
  };

  const onBeat = () => {
    if (!state.active) return;
    const prog = CHORD_PROGRESSIONS[state.progression] || CHORD_PROGRESSIONS.pop;
    state.beatCount++;
    const pct = ((state.beatCount % state.beatsPerChord) / state.beatsPerChord) * 100;
    if (progressBar) progressBar.style.width = pct + '%';
    if (state.beatCount % state.beatsPerChord === 0) {
      state.chordIdx = (state.chordIdx + 1) % prog.length;
      updateDisplay();
    }
  };

  metro.onChordBeat = onBeat;

  toggle?.addEventListener('change', () => {
    state.active = toggle.checked;
    body?.classList.toggle('active', state.active);
    if (state.active) {
      state.chordIdx = 0;
      state.beatCount = 0;
      updateDisplay();
    } else {
      if (progressBar) progressBar.style.width = '0%';
    }
  });

  progressionSel?.addEventListener('change', () => {
    state.progression = progressionSel.value;
    state.chordIdx = 0;
    state.beatCount = 0;
    updateDisplay();
  });

  beatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      beatBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.beatsPerChord = +btn.dataset.beats;
      state.beatCount = 0;
      if (progressBar) progressBar.style.width = '0%';
    });
  });

  updateDisplay();
};

// === SCROLL ANIMATIONS ===
const initScrollAnim = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.exercise-card, .scale-card, .chord-diagram-card, .mode-item, .vl-principle').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
};

// === INIT ===
document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initNav();
  initTabs();
  initFretboard();
  initChordLibrary();
  initMetronome();
  initScrollAnim();
});
