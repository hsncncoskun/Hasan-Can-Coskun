// Topaç Arena: kurallar ve fizik. Ekrana dokunmaz, tek başına çalışır.
export const R = 10, TR = 0.95, LIMIT = 31, WIN = 3;
export const GATES = [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6], GATE_W = 0.23;

export const PARTS = {
  bas: [
    { id: 'kubbe', ad: 'Kubbe', g: 5, not: 'Sadece görünüş' },
    { id: 'nar', ad: 'Nar', g: 5, not: 'Sadece görünüş' },
    { id: 'lale', ad: 'Lale', g: 5, not: 'Sadece görünüş' },
    { id: 'yildiz', ad: 'Yıldız', g: 5, not: 'Sadece görünüş' },
  ],
  halka: [
    { id: 'mahmuz', ad: 'Mahmuz', g: 8, not: 'Zırhı daha çabuk kırar', atk: 1.3 },
    { id: 'tokmak', ad: 'Tokmak', g: 11, not: 'Rakibi uzağa savurur', knock: 1.5 },
    { id: 'testere', ad: 'Testere', g: 9, not: 'Her değişinde yıpratır', saw: 1 },
    { id: 'sur', ad: 'Sur', g: 10, not: 'Daha az hasar alırsın', def: 0.78 },
  ],
  govde: [
    { id: 'saat', ad: 'Saat', g: 6, not: 'Tam vaktinde savuşturmak kolaylaşır', win: 1.6 },
    { id: 'davul', ad: 'Davul', g: 8, not: 'Tam savuşturma rakibi fırlatır', boom: 1 },
    { id: 'degirmen', ad: 'Değirmen', g: 9, not: 'İsabet edince enerji kazanırsın', gain: 9 },
    { id: 'kabuk', ad: 'Kabuk', g: 10, not: 'Kalkan enerjiyi az harcar', guard: 0.5 },
  ],
  uc: [
    { id: 'tuy', ad: 'Tüy', g: 5, not: 'Atılmak az enerji harcar', cost: 0.6 },
    { id: 'kazik', ad: 'Kazık', g: 8, not: 'Zor savrulursun', grip: 0.7 },
    { id: 'zemberek', ad: 'Zemberek', g: 7, not: 'Atılma hakkın çabuk dolar', wind: 1.45 },
    { id: 'heybe', ad: 'Heybe', g: 9, not: 'Bir atılma hakkın fazla', extra: 1 },
  ],
};
export const SLOTS = ['bas', 'halka', 'govde', 'uc'];
export const part = (slot, id) => PARTS[slot].find(p => p.id === id) || PARTS[slot][0];
export const weight = b => SLOTS.reduce((n, s) => n + part(s, b[s]).g, 0);
export function randomBuild(rnd = Math.random) {
  for (;;) {
    const b = {};
    for (const s of SLOTS) b[s] = PARTS[s][Math.floor(rnd() * PARTS[s].length)].id;
    if (weight(b) <= LIMIT) return b;
  }
}

export const LEVELS = {
  kolay: { wait: [1.5, 2.6], err: 0.42, charge: [0.35, 0.6], parry: 0.12, late: 0.5, lead: 0.2, gate: 0, dmg: 0.8 },
  orta: { wait: [0.9, 1.7], err: 0.2, charge: [0.5, 0.9], parry: 0.32, late: 0.35, lead: 0.7, gate: 0.4, dmg: 1 },
  zor: { wait: [0.5, 1.1], err: 0.08, charge: [0.7, 1], parry: 0.52, late: 0.16, lead: 1, gate: 0.9, dmg: 1 },
};

function makeTop(i, build) {
  const h = part('halka', build.halka), g = part('govde', build.govde), u = part('uc', build.uc);
  const max = 3 + (u.extra || 0);
  return {
    i, build, m: weight(build) / 28, x: i ? 6 : -6, z: 0, vx: 0, vz: i ? -3 : 3,
    hp: 100, en: 100, ch: max, max, chT: 0,
    aim: false, ax: i ? -1 : 1, az: 0, charge: 0, dash: 0, pow: 0,
    guard: false, gT: 9, gCool: 0, stun: 0, hitT: 0, out: null,
    st: {
      atk: h.atk || 1, knock: h.knock || 1, saw: h.saw || 0, def: h.def || 1,
      win: 0.17 * (g.win || 1), boom: g.boom || 0, gain: g.gain || 0, guard: g.guard || 1,
      cost: u.cost || 1, grip: u.grip || 1, wind: u.wind || 1,
    },
  };
}

export function makeRound(b0, b1, rnd = Math.random) {
  return { t: 0, rnd, tops: [makeTop(0, b0), makeTop(1, b1)], item: null, itemT: 5, ev: [], over: null };
}

const len = Math.hypot;
export const inGate = a => GATES.some(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < GATE_W);

function finish(w, loser, how) {
  if (w.over) return;
  w.tops[loser].out = how;
  w.over = { win: 1 - loser, how, pts: how === 'kirildi' ? 2 : 1 };
  w.ev.push({ k: 'over', ...w.over, x: w.tops[loser].x, z: w.tops[loser].z });
}

// Girdi: { aim, dx, dz, guard }. "aim" bırakılınca topaç atılır.
function control(w, p, c, dt) {
  const s = p.st;
  if (p.stun > 0) { p.stun -= dt; p.aim = false; p.charge = 0; p.guard = false; p.wasAim = c.aim; return; }
  const wantGuard = c.guard && p.en > 3 && p.gCool <= 0;
  if (wantGuard && !p.guard) { p.guard = true; p.gT = 0; w.ev.push({ k: 'guard', i: p.i }); }
  if (!wantGuard && p.guard) { p.guard = false; p.gCool = 0.35; }
  if (p.guard) { p.en -= 11 * s.guard * dt; p.aim = false; p.charge = 0; p.wasAim = c.aim; return; }
  const l = len(c.dx, c.dz);
  if (c.aim && l > 0.01) {
    p.ax = c.dx / l; p.az = c.dz / l;
    // Hak yoksa nişan alınır ama dolmaz
    p.aim = true;
    if (p.ch > 0) p.charge = Math.min(1, p.charge + dt / 0.55);
  } else if (p.aim) {
    p.aim = false;
    if (!c.cancel && p.ch > 0 && p.charge > 0.06 && p.en > 1) {
      const v = 13 + 12 * p.charge;
      p.vx = p.vx * 0.15 + p.ax * v; p.vz = p.vz * 0.15 + p.az * v;
      p.dash = 0.55; p.pow = 0.45 + 0.55 * p.charge; p.ch--; p.en -= (4 + 4 * p.charge) * s.cost;
      w.ev.push({ k: 'dash', i: p.i, pow: p.pow });
    }
    p.charge = 0;
  }
}

function strike(w, a, d, nx, nz, rel) {
  // a: atılan, d: yakalanan; n: a'dan d'ye doğru
  const s = a.st, x = (a.x + d.x) / 2, z = (a.z + d.z) / 2, both = d.dash > 0;
  const f = Math.min(1.25, rel / 22) * (0.6 + 0.4 * a.pow);
  if (d.guard && d.gT < d.st.win) {
    a.stun = 0.75; a.dash = 0; a.en -= 8;
    const b = d.st.boom ? 21 : 12;
    a.vx = -nx * b; a.vz = -nz * b; d.vx *= 0.2; d.vz *= 0.2;
    d.ch = Math.min(d.max, d.ch + 1); d.en = Math.min(100, d.en + 6);
    w.ev.push({ k: 'parry', i: d.i, x, z }); return true;
  }
  let dmg = 17 * f * s.atk * d.st.def * (a.dmgMul || 1) * (both ? 0.55 : 1);
  if (d.stun > 0) dmg *= 1.25;
  let k = 7 * f * s.knock * d.st.grip / d.m;
  if (d.guard) { dmg *= 0.22; k *= 0.35; d.en -= 7 * d.st.guard; w.ev.push({ k: 'block', i: d.i, x, z, f }); }
  else {
    w.ev.push({ k: 'hit', i: d.i, x, z, f, dmg });
    if (d.aim) { d.charge = 0; }
    if (s.gain) a.en = Math.min(100, a.en + s.gain);
  }
  d.hp -= dmg; d.hitT = 0.2; d.vx += nx * k; d.vz += nz * k;
  return false;
}

export function step(w, dt, inp) {
  w.t += dt;
  const [A, B] = w.tops;
  for (const p of w.tops) {
    if (p.out) continue;
    p.gT += dt; p.gCool -= dt; p.dash -= dt; p.hitT -= dt;
    if (!w.over) control(w, p, inp[p.i], dt);
    if (p.ch < p.max && !p.aim) { p.chT += dt * p.st.wind; if (p.chT > 1.7) { p.chT = 0; p.ch++; w.ev.push({ k: 'charge', i: p.i }); } }
    // Kâse eğimi, dönüşten gelen yan itiş, sürtünme
    const r = len(p.x, p.z) || 1e-6, slow = p.guard ? 3 : p.stun > 0 ? 1.6 : p.dash > 0 ? 0.5 : 1.1;
    p.vx -= p.x * 1.25 * dt; p.vz -= p.z * 1.25 * dt;
    if (p.dash <= 0 && p.stun <= 0) { const q = Math.min(1, r / 4) * 5.2 * (p.en / 100 * 0.6 + 0.4); p.vx += -p.z / r * q * dt; p.vz += p.x / r * q * dt; }
    const f = Math.exp(-slow * dt); p.vx *= f; p.vz *= f;
    p.x += p.vx * dt; p.z += p.vz * dt;
    if (!w.over) p.en -= (0.9 + Math.max(0, w.t - 40) * 0.12) * dt;
    // Kenar
    const d = len(p.x, p.z);
    if (d > R - TR) {
      const nx = p.x / d, nz = p.z / d, vn = p.vx * nx + p.vz * nz;
      if (inGate(Math.atan2(p.z, p.x)) && (vn > 14 || p.leaving)) {
        p.leaving = true;
        if (d > R + 0.6) { finish(w, p.i, 'cikti'); }
      } else {
        p.leaving = false;
        if (vn > 0) {
          p.vx -= 1.75 * vn * nx; p.vz -= 1.75 * vn * nz;
          if (vn > 4) { w.ev.push({ k: 'wall', i: p.i, x: p.x, z: p.z, f: Math.min(1, vn / 20) }); if (p.hitT > -0.6 && p.dash <= 0) p.hp -= vn * 0.18; }
        }
        p.x = nx * (R - TR); p.z = nz * (R - TR);
      }
    } else p.leaving = false;
  }
  // Çarpışma
  if (!A.out && !B.out) {
    const dx = B.x - A.x, dz = B.z - A.z, d = len(dx, dz) || 1e-6;
    if (d < TR * 2) {
      const nx = dx / d, nz = dz / d, o = (TR * 2 - d) / 2;
      A.x -= nx * o; A.z -= nz * o; B.x += nx * o; B.z += nz * o;
      const rel = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz;
      if (rel > 0) {
        const j = 1.75 * rel / (1 / A.m + 1 / B.m);
        const av = A.vx * nx + A.vz * nz, bv = -(B.vx * nx + B.vz * nz);
        const ad = A.dash > 0 && av > 3, bd = B.dash > 0 && bv > 3;
        A.vx -= j / A.m * nx; A.vz -= j / A.m * nz; B.vx += j / B.m * nx; B.vz += j / B.m * nz;
        if (!w.over) {
          let parried = false;
          if (ad) parried = strike(w, A, B, nx, nz, rel);
          if (bd && !parried) strike(w, B, A, -nx, -nz, rel);
          if (!ad && !bd && rel > 1.5) { A.hp -= rel * 0.16 * A.st.def; B.hp -= rel * 0.16 * B.st.def; w.ev.push({ k: 'tik', x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, f: Math.min(1, rel / 12) }); }
          if (A.st.saw && !B.guard) B.hp -= 3.2 * B.st.def; if (B.st.saw && !A.guard) A.hp -= 3.2 * A.st.def;
          if (ad) A.dash = Math.min(A.dash, 0.08); if (bd) B.dash = Math.min(B.dash, 0.08);
        }
      }
    }
  }
  // Ödül
  if (!w.over) {
    if (w.item) {
      w.item.t -= dt;
      for (const p of w.tops) if (w.item && len(p.x - w.item.x, p.z - w.item.z) < TR + 0.7) {
        if (w.item.kind === 'enerji') { p.en = Math.min(100, p.en + 30); p.ch = p.max; } else p.hp = Math.min(100, p.hp + 22);
        w.ev.push({ k: 'item', i: p.i, kind: w.item.kind, x: p.x, z: p.z }); w.item = null; w.itemT = 7;
      }
      if (w.item && w.item.t <= 0) { w.item = null; w.itemT = 5; }
    } else if ((w.itemT -= dt) <= 0) {
      let a; do a = w.rnd() * Math.PI * 2; while (inGate(a) || inGate(a + 0.2) || inGate(a - 0.2));
      w.item = { kind: w.rnd() < 0.6 ? 'enerji' : 'zirh', x: Math.cos(a) * 7.4, z: Math.sin(a) * 7.4, t: 9 };
      w.ev.push({ k: 'spawn', x: w.item.x, z: w.item.z });
    }
    for (const p of w.tops) { p.en = Math.max(0, p.en); p.hp = Math.max(0, p.hp); }
    // Aynı anda biterse canı/enerjisi az olan kaybeder
    const dead = w.tops.filter(p => p.hp <= 0), tired = w.tops.filter(p => p.en <= 0);
    if (dead.length) finish(w, (dead.length > 1 ? (A.en < B.en ? A : B) : dead[0]).i, 'kirildi');
    else if (tired.length) finish(w, (tired.length > 1 ? (A.hp < B.hp ? A : B) : tired[0]).i, 'durdu');
  }
}

export function makeBot(level, rnd = Math.random) {
  const L = LEVELS[level], rr = ([a, b]) => a + (b - a) * rnd();
  let wait = rr(L.wait) + 0.4, aimFor = 0, off = 0, guardT = 0, seen = false, parryAt = -1, goal = 'rakip';
  return (w, i, dt) => {
    const me = w.tops[i], op = w.tops[1 - i], c = { aim: false, dx: 0, dz: 0, guard: false };
    me.dmgMul = L.dmg;
    const dx = op.x - me.x, dz = op.z - me.z, d = len(dx, dz) || 1e-6;
    // Gelen atılışa karşı kalkan: her atılış için bir kez karar ver
    if (op.dash > 0 && !op.out) {
      const close = -((op.vx - me.vx) * dx + (op.vz - me.vz) * dz) / d, eta = (d - TR * 2) / Math.max(close, 0.1);
      const aimed = len(op.vx, op.vz) > 6 && close > 6;
      if (!seen && aimed) { seen = true; if (rnd() < L.parry) parryAt = me.st.win * 0.6 + (rnd() - 0.35) * L.late; }
      if (parryAt > -1 && aimed && eta < Math.max(0.03, parryAt)) { guardT = 0.3; parryAt = -1; }
    } else { seen = false; parryAt = -1; }
    if (guardT > 0) { guardT -= dt; c.guard = true; aimFor = 0; return c; }
    if (aimFor > 0) {
      aimFor -= dt;
      let tx = op.x, tz = op.z;
      if (goal === 'odul' && w.item) { tx = w.item.x; tz = w.item.z; }
      else { const t = d / 24 * L.lead; tx += op.vx * t; tz += op.vz * t; }
      const a = Math.atan2(tz - me.z, tx - me.x) + off;
      c.dx = Math.cos(a); c.dz = Math.sin(a); c.aim = aimFor > 0;
      if (!c.aim) wait = rr(L.wait);
      return c;
    }
    wait -= dt;
    // Rakip nişandayken ya da sersemken bekleme
    if (L.lead === 1 && (op.stun > 0 || op.aim) && me.ch > 0) wait -= dt * 2;
    if (wait <= 0 && me.ch > 0 && me.en > 8) {
      goal = 'rakip';
      if (w.item && (me.en < 45 || me.hp < 45) && rnd() < 0.3 + L.lead * 0.5) goal = 'odul';
      off = (rnd() - 0.5) * 2 * L.err;
      aimFor = rr(L.charge) * 0.55;
      // Zorda: rakip kapının önündeyse tam güç
      if (goal === 'rakip' && rnd() < L.gate && inGate(Math.atan2(dz, dx))) { aimFor = 0.6; off *= 0.5; }
    }
    return c;
  };
}
