'use strict';
// Skill wheel, panels and personal plan. Content lives in data.js, which loads first.
{
  const TITLE = document.title;
  const $ = (i) => document.getElementById(i),
    esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const N = TREE.length,
    STEP = 360 / N,
    LV = ['', 'Starter', 'Working', 'Advanced'],
    GR = { base: 'Foundations', area: 'Program area', cap: 'Capability' };
  const SK = {},
    ORDER = [];
  TREE.forEach((d, i) =>
    d[5].forEach((s, j) => {
      SK[s[0]] = {
        id: s[0],
        name: s[1],
        lv: s[2],
        sum: s[3],
        can: s[4],
        job: s[5],
        res: s[6],
        pre: s[7],
        d: i,
        j,
      };
      ORDER.push(s[0]);
    }),
  );
  const DI = Object.fromEntries(TREE.map((d, i) => [d[0], i]));
  /* ---------- state: every entry carries a time, newest wins when copies merge ---------- */
  const KEY = 'ph-skill-tree-v1';
  let S = { s: {}, p: {}, role: { v: '', t: 0 } },
    cur = 1,
    open = null,
    view = 'tree';
  const merge = (a, b) => {
    for (const k of ['s', 'p'])
      for (const i in b?.[k] || {})
        if (SK[i] && (b[k][i].t || 0) > (a[k][i]?.t || 0)) a[k][i] = { ...b[k][i] };
    if ((b?.role?.t || 0) > a.role.t) a.role = { ...b.role };
    return a;
  };
  try {
    merge(S, JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch {}
  const mask = (i) => S.s[i]?.m || 0,
    cnt = (i) => [0, 1, 2, 3].filter((b) => (mask(i) >> b) & 1).length,
    done = (i) => mask(i) === 15;
  const role = () => (ROLES[S.role.v] ? S.role.v : ''),
    roleSet = () => new Set(role() ? ROLES[role()][1].split(' ') : []);
  const inPlan = (i) => !!S.p[i]?.on;
  const local = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch {}
  };
  const save = local;
  const say = (t) => {
    $('say').textContent = '';
    setTimeout(() => ($('say').textContent = t), 60);
  };
  /* ---------- wheel ---------- */
  const pt = (r, a) =>
    [500 + r * Math.sin((a * Math.PI) / 180), 500 - r * Math.cos((a * Math.PI) / 180)]
      .map((v) => v.toFixed(1))
      .join(' ');
  const arc = (r, a, b) => `M${pt(r, a)}A${r} ${r} 0 0 ${b > a ? 1 : 0} ${pt(r, b)}`;
  function drawWheel() {
    const H = STEP / 2;
    $('wheel').innerHTML =
      '<g id="spin">' +
      TREE.map((d, i) => {
        const n = d[5].length,
          g = Math.min(4.6, 22 / n);
        return (
          `<g class="sec" id="sec-${i}" role="button" data-i="${i}" transform="rotate(${i * STEP} 500 500)" style="--c:var(--${d[3]})"><path class="wedge" d="M${pt(150, -H)}L${pt(492, -H)}A492 492 0 0 1 ${pt(492, H)}L${pt(150, H)}A150 150 0 0 0 ${pt(150, -H)}Z"/><path id="la-${i}" d="${arc(463, -H, H)}" fill="none"/><path id="lb-${i}" d="${arc(476, H, -H)}" fill="none"/><text text-anchor="middle"><textPath startOffset="50%" href="#la-${i}">${esc(d[2])}</textPath></text>` +
          `<path class="w" d="M500 390V312"/>` +
          d[5]
            .map((s, j) => {
              const a = (j - (n - 1) / 2) * g;
              return `<path class="w" d="M500 300C500 268 ${pt(232, a)} ${pt(262, a)}"/><g class="bar" id="bar-${s[0]}" data-s="${s[0]}" transform="rotate(${a} 500 500)"><rect class="hit" x="491" y="54" width="18" height="190" rx="4"/>${[
                0, 1, 2, 3,
              ]
                .map((b) => {
                  const y = 231 - b * 43;
                  return `<path class="t" data-b="${b}" d="${[0, 1, 2, 3, 4, 5].map((k) => `M493 ${y - k * 6.5}H507`).join('')}"/>`;
                })
                .join('')}<circle class="mark" cx="500" cy="56" r="4.5"/></g>`;
            })
            .join('') +
          `<circle class="halo" cx="500" cy="305" r="22"/><circle class="node" cx="500" cy="305" r="12"/></g>`
        );
      }).join('') +
      '</g><g aria-hidden="true"><circle cx="500" cy="500" r="110" fill="#fff"/><text id="hub" x="500" y="512" text-anchor="middle" font-size="68" font-weight="800" fill="#0c3a34"></text><text x="500" y="546" text-anchor="middle" font-size="20" font-weight="600" fill="#0c3a34">of ' +
      ORDER.length +
      ' skills</text></g>';
  }
  let rot = 0;
  function paintWheel() {
    const rs = roleSet();
    $('spin').classList.toggle('dim', rs.size > 0);
    const want = -cur * STEP;
    rot = want + 360 * Math.round((rot - want) / 360);
    $('spin').style.transform = `rotate(${rot}deg)`;
    TREE.forEach((d, i) => {
      const g = $('sec-' + i),
        off = ((((i - cur) * STEP) % 360) + 360) % 360,
        low = off > 95 && off < 265,
        on = i === cur;
      g.classList.toggle('on', on);
      g.setAttribute('tabindex', on ? 0 : -1);
      g.setAttribute('aria-pressed', on);
      g.setAttribute(
        'aria-label',
        `${d[2]}, ${d[1]}: ${d[5].filter((s) => done(s[0])).length} of ${d[5].length} skills complete`,
      );
      g.querySelector('textPath').setAttribute('href', (low ? '#lb-' : '#la-') + i);
    });
    ORDER.forEach((id) => {
      const b = $('bar-' + id);
      b.classList.toggle('r', rs.has(id));
      b.classList.toggle('hot', open === id);
      b.querySelectorAll('.t').forEach((t, k) => t.classList.toggle('f', !!((mask(id) >> k) & 1)));
    });
    $('hub').textContent = ORDER.filter(done).length;
  }
  const fit = () => {
    const w = $('v-tree').clientWidth;
    if (w)
      $('wheel').setAttribute(
        'viewBox',
        innerWidth >= 960
          ? '0 0 1000 1000'
          : w < 520
            ? '290 4 420 416'
            : w < 720
              ? '190 4 620 440'
              : '60 4 880 440',
      );
  };
  /* ---------- panel ---------- */
  const pips = (i) =>
    `<span class="pips" aria-hidden="true">${[0, 1, 2, 3].map((b) => `<i class="${(mask(i) >> b) & 1 ? 'f' : ''}"></i>`).join('')}</span>`;
  const skillBtn = (i, extra = '') =>
    `<li><button type="button" data-open="${i}"><b>${esc(SK[i].name)}</b><small>${extra}${LV[SK[i].lv]} level, ${cnt(i)} of 4 done${roleSet().has(i) ? ', in your role path' : ''}</small>${pips(i)}</button></li>`;
  const resLi = (r) => {
    const x = RES[r];
    return `<li><a href="${esc(x[3])}" target="_blank" rel="noopener">${esc(x[0])}</a><span>${esc(x[2])}, ${esc(x[1])}</span></li>`;
  };
  function drawPanel() {
    const d = TREE[cur];
    $('disc').value = cur;
    if (!open) {
      $('panel').innerHTML =
        `<p class="mut">${GR[d[3]]}</p><h2 id="ph" tabindex="-1">${esc(d[1])}</h2><p class="lead">${esc(d[4])}</p><ul class="skills">${d[5].map((s) => skillBtn(s[0])).join('')}</ul>`;
      return;
    }
    const k = SK[open],
      nx = ORDER.filter((i) => SK[i].pre.includes(open));
    $('panel').innerHTML =
      `<button type="button" class="link" id="back">Back to ${esc(d[1])}</button><h2 id="ph" tabindex="-1">${esc(k.name)}</h2><p class="lead">${esc(k.sum)}</p><p class="mut">${LV[k.lv]} level. <span id="k-n"></span></p>
<fieldset class="can"><legend>I can</legend>${k.can.map((c, b) => `<label for="can-${b}"><input type="checkbox" id="can-${b}" data-b="${b}" ${(mask(open) >> b) & 1 ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}</fieldset>
<div class="row"><button type="button" class="go" id="k-all"></button><button type="button" id="k-plan"></button></div>
<div class="try"><h3>Try it at work</h3><p>${esc(k.job)}</p></div>
<h3>Learn it free</h3><ul class="res">${k.res.map(resLi).join('')}</ul>
${k.pre.length ? `<h3>Builds on</h3><ul class="skills">${k.pre.map((i) => skillBtn(i)).join('')}</ul>` : ''}${nx.length ? `<h3>Leads to</h3><ul class="skills">${nx.map((i) => skillBtn(i)).join('')}</ul>` : ''}`;
    paintSkill();
  }
  function paintSkill() {
    if (!open || !$('k-n')) return;
    $('k-n').textContent = cnt(open) + ' of 4 done.';
    $('k-all').textContent = done(open) ? 'Clear all four' : 'I know all of this';
    $('k-plan').textContent = inPlan(open) ? 'Remove from my plan' : 'Add to my plan';
    $('panel')
      .querySelectorAll('[data-b]')
      .forEach((c) => (c.checked = !!((mask(open) >> c.dataset.b) & 1)));
  }
  function setMask(i, m) {
    S.s[i] = { m, t: Date.now() };
    save();
    paintSkill();
    paintWheel();
  }
  function setPlan(i, on) {
    S.p[i] = { ...S.p[i], on, t: Date.now() };
    save();
    say(SK[i].name + (on ? ' added to your plan' : ' removed from your plan'));
  }
  /* ---------- plan ---------- */
  const day = () => {
    const n = new Date();
    return [n.getFullYear(), n.getMonth() + 1, n.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
  };
  const chosen = () => ORDER.filter(inPlan).sort((a, b) => (S.p[a].d || '9').localeCompare(S.p[b].d || '9'));
  function drawPlan() {
    const r = role(),
      rs = [...roleSet()],
      p = chosen(),
      c = rs.filter(done).length,
      all = ORDER.filter(done);
    const next = (r ? rs : ORDER.filter((i) => SK[i].lv === 1))
      .filter((i) => !done(i) && !inPlan(i))
      .sort(
        (a, b) =>
          SK[a].pre.filter((x) => !done(x)).length - SK[b].pre.filter((x) => !done(x)).length ||
          SK[a].lv - SK[b].lv,
      )
      .slice(0, 6);
    $('plan-body').innerHTML =
      (r
        ? `<div style="max-width:640px"><label for="rp">${c} of ${rs.length} ${esc(ROLES[r][0].toLowerCase())} skills complete</label><progress id="rp" max="${rs.length}" value="${c}"></progress></div>`
        : '') +
      `<section aria-labelledby="hp1"><h2 id="hp1" tabindex="-1">Working on</h2>${p.length ? `<ul class="list">${p.map((i) => `<li><div><button type="button" class="link" data-open="${i}">${esc(SK[i].name)}</button><small>${cnt(i)} of 4 done${done(i) ? ', complete' : S.p[i].d && S.p[i].d < day() ? ', past its target date' : ''}</small></div><div><label for="due-${i}">Target date<span class="vh"> for ${esc(SK[i].name)}</span></label> <input type="date" id="due-${i}" data-due="${i}" value="${esc(S.p[i].d)}"></div><button type="button" data-drop="${i}">Remove<span class="vh"> ${esc(SK[i].name)}</span></button></li>`).join('')}</ul><div class="row"><button type="button" class="go" id="p-copy">Copy plan as text</button><button type="button" id="p-csv">Download as spreadsheet (CSV)</button></div>` : '<p>Nothing chosen yet. Two or three skills at a time is plenty.</p>'}</section>` +
      `<section aria-labelledby="hp2"><h2 id="hp2">${r ? 'Suggested next for your role' : 'Good places to start'}</h2><ul class="list">${
        next
          .map((i) => {
            const miss = SK[i].pre.filter((x) => !done(x));
            return `<li><div><button type="button" class="link" data-open="${i}">${esc(SK[i].name)}</button><small>${esc(TREE[SK[i].d][1])}, ${LV[SK[i].lv].toLowerCase()} level${miss.length ? '. Builds on ' + esc(miss.map((x) => SK[x].name).join(' and ')) : ''}</small></div><button type="button" data-add="${i}">Add to plan<span class="vh">: ${esc(SK[i].name)}</span></button></li>`;
          })
          .join('') || '<li>You have finished or planned everything here.</li>'
      }</ul></section>` +
      `<section aria-labelledby="hp3"><h2 id="hp3">Completed</h2>${all.length ? `<ul class="list">${all.map((i) => `<li><div><button type="button" class="link" data-open="${i}">${esc(SK[i].name)}</button></div></li>`).join('')}</ul>` : '<p>Skills appear here once all four statements are ticked.</p>'}<button type="button" id="p-reset">Clear all my progress</button></section>`;
  }
  const planText = () =>
    ['My development plan', 'Date: ' + day(), ...(role() ? ['Role: ' + ROLES[role()][0]] : []), '']
      .concat(
        chosen().flatMap((i) => [
          SK[i].name + ' (' + cnt(i) + ' of 4 done' + (S.p[i].d ? ', target ' + S.p[i].d : '') + ')',
          ...SK[i].can.map((c, b) => '  ' + ((mask(i) >> b) & 1 ? '[x] ' : '[ ] ') + c),
          '  Practice: ' + SK[i].job,
          ...SK[i].res.map((r) => '  Learn: ' + RES[r][0] + ' ' + RES[r][3]),
          '',
        ]),
      )
      .join('\n');
  const q = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';
  const planCsv = () =>
    '\ufeff' +
    [
      [
        'Skill',
        'Discipline',
        'Level',
        'Statements done (of 4)',
        'Target date',
        'Practice at work',
        'Resources',
      ],
      ...chosen().map((i) => [
        SK[i].name,
        TREE[SK[i].d][1],
        LV[SK[i].lv],
        cnt(i),
        S.p[i].d || '',
        SK[i].job,
        SK[i].res.map((r) => RES[r][3]).join(' '),
      ]),
    ]
      .map((r) => r.map(q).join(','))
      .join('\r\n');
  const download = (name, text) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  /* ---------- library and finder ---------- */
  const hit = (t, v) =>
    v
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every((w) => t.includes(w));
  const RT = Object.keys(RES)
    .map((r) => [
      r,
      RES[r].slice(0, 3).join(' ').toLowerCase() +
        ' ' +
        ORDER.filter((i) => SK[i].res.includes(r))
          .map((i) => SK[i].name)
          .join(' ')
          .toLowerCase(),
    ])
    .sort((a, b) => RES[a[0]][0].localeCompare(RES[b[0]][0]));
  function drawLib() {
    const l = RT.filter(
      ([r, t]) => hit(t, $('lib-q').value) && (!$('lib-k').value || RES[r][2] === $('lib-k').value),
    );
    $('lib-n').textContent = l.length ? l.length + ' resources' : 'No matches. Try a broader word.';
    $('lib-list').innerHTML = l.map(([r]) => resLi(r)).join('');
  }
  const ST = ORDER.map((i) => [
    i,
    [SK[i].name, SK[i].sum, ...SK[i].can, SK[i].job, TREE[SK[i].d][1], ...SK[i].res.map((r) => RES[r][0])]
      .join(' ')
      .toLowerCase(),
  ]);
  function drawFind() {
    const v = $('find-q').value.trim(),
      l = v
        ? ST.filter(([i, t]) => hit(t, v)).sort(
            (a, b) => hit(SK[b[0]].name.toLowerCase(), v) - hit(SK[a[0]].name.toLowerCase(), v),
          )
        : ST;
    $('find-n').textContent = l.length
      ? l.length + (l.length === 1 ? ' skill' : ' skills')
      : 'No matches. Try a broader word.';
    $('find-list').innerHTML = l.map(([i]) => skillBtn(i, esc(TREE[SK[i].d][2]) + '. ')).join('');
  }
  /* ---------- routing ---------- */
  function route(focus) {
    const h = location.hash.slice(1),
      was = view;
    view = 'tree';
    if (['plan', 'library'].includes(h)) view = h;
    else if (SK[h]) {
      open = h;
      cur = SK[h].d;
    } else if (h in DI) {
      cur = DI[h];
      open = null;
    } else if (h === 'tree' || !h) open = null;
    for (const v of ['tree', 'plan', 'library']) $('v-' + v).hidden = v !== view;
    document
      .querySelectorAll('header nav a[href^="#"]')
      .forEach((a) =>
        a.hash === '#' + view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
      );
    const label =
      view === 'plan' ? 'My plan, ' : view === 'library' ? 'Resources, ' : open ? SK[open].name + ', ' : '';
    document.title = label ? label.replace(/, $/, '') + ' | Public Health Skill Tree' : TITLE;
    if (view === 'tree') {
      fit();
      drawPanel();
      paintWheel();
    } else if (view === 'plan') drawPlan();
    else drawLib();
    if (focus === 'wheel') {
      $('sec-' + cur).focus({ preventScroll: true });
      return;
    }
    if (focus === 'keep') return;
    if (focus) {
      const t = view !== 'tree' ? $('h-' + view) : h && h !== 'tree' ? $('ph') : $('h-tree');
      t.focus({ preventScroll: true });
      if (view !== was) scrollTo(0, 0);
      else if (t.getBoundingClientRect().top < 0 || t.getBoundingClientRect().top > innerHeight * 0.6)
        t.scrollIntoView({ block: 'start' });
    }
  }
  let how = true;
  const go = (h, f = true) => {
    if (location.hash === '#' + h) return route(f);
    how = f;
    location.hash = h;
  };
  addEventListener('hashchange', () => {
    if (location.hash === '#main') return;
    const f = how;
    how = true;
    route(f);
  });
  const turn = (n, f) => {
    cur = (n + N) % N;
    go(TREE[cur][0], f);
  };
  /* ---------- events ---------- */
  drawWheel();
  const opts =
    '<option value="">All roles</option>' +
    Object.entries(ROLES)
      .map(([k, v]) => `<option value="${k}">${esc(v[0])}</option>`)
      .join('');
  $('role').innerHTML = opts;
  $('role2').innerHTML = opts.replace('All roles', 'Choose a role');
  const syncRole = () => {
    $('role').value = $('role2').value = role();
  };
  syncRole();
  $('disc').innerHTML = TREE.map((d, i) => `<option value="${i}">${esc(d[1])}</option>`).join('');
  $('lib-k').innerHTML =
    '<option value="">All types</option>' +
    [...new Set(Object.values(RES).map((r) => r[2]))]
      .sort()
      .map((k) => `<option>${k}</option>`)
      .join('');
  for (const i of ['role', 'role2'])
    $(i).onchange = (e) => {
      S.role = { v: e.target.value, t: Date.now() };
      save();
      syncRole();
      view === 'plan' ? drawPlan() : (paintWheel(), open || drawPanel());
      say(role() ? ROLES[role()][0] + ': ' + roleSet().size + ' skills highlighted' : 'Showing all roles');
    };
  $('disc').onchange = (e) => turn(+e.target.value, 'keep');
  $('prev').onclick = () => {
    turn(cur - 1, 'keep');
    say(TREE[cur][1]);
  };
  $('next').onclick = () => {
    turn(cur + 1, 'keep');
    say(TREE[cur][1]);
  };
  $('wheel').onclick = (e) => {
    const g = e.target.closest('.sec');
    if (!g) return;
    const b = e.target.closest('.bar');
    if (b && +g.dataset.i === cur) go(b.dataset.s);
    else turn(+g.dataset.i, 'wheel');
  };
  $('wheel').onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) {
      e.preventDefault();
      turn(cur + d, 'wheel');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open = null;
      how = true;
      location.hash === '#' + TREE[cur][0] ? route(true) : go(TREE[cur][0]);
    }
  };
  for (const ev of ['pointerover', 'focusin'])
    $('panel').addEventListener(ev, (e) => {
      const i = e.target.closest('[data-open]')?.dataset.open;
      document.querySelectorAll('.bar.hot').forEach((b) => b.classList.toggle('hot', b.dataset.s === open));
      if (i) $('bar-' + i).classList.add('hot');
    });
  $('panel').onchange = (e) => {
    const b = e.target.dataset.b;
    if (b != null) setMask(open, mask(open) ^ (1 << b));
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (d.open) {
      if ($('find').open) $('find').close();
      go(d.open);
    } else if (t.id === 'back') go(TREE[cur][0]);
    else if (t.id === 'k-all') {
      setMask(open, done(open) ? 0 : 15);
      say(cnt(open) + ' of 4 done');
    } else if (t.id === 'k-plan') {
      setPlan(open, !inPlan(open));
      paintSkill();
    } else if (d.add) {
      setPlan(d.add, true);
      drawPlan();
      $('hp1').focus();
    } else if (d.drop) {
      setPlan(d.drop, false);
      drawPlan();
      $('hp1').focus();
    } else if (t.id === 'p-copy')
      navigator.clipboard.writeText(planText()).then(
        () => {
          t.textContent = 'Copied';
          say('Plan copied');
        },
        () => {
          t.textContent = 'Copying is blocked here';
        },
      );
    else if (t.id === 'p-csv') {
      download('my-development-plan.csv', planCsv());
      say('Plan downloaded');
    } else if (t.id === 'p-reset') $('reset').showModal();
  });
  $('plan-body').addEventListener('change', (e) => {
    const i = e.target.dataset.due;
    if (i) {
      S.p[i] = { ...S.p[i], d: e.target.value, t: Date.now() };
      save();
    }
  });
  $('reset-no').onclick = () => $('reset').close();
  $('reset-yes').onclick = () => {
    const t = Date.now();
    for (const i in S.s) S.s[i] = { m: 0, t };
    for (const i in S.p) S.p[i] = { on: false, d: '', t };
    S.role = { v: '', t };
    save();
    syncRole();
    $('reset').close();
    drawPlan();
    $('h-plan').focus();
    say('Progress cleared');
  };
  $('find-open').onclick = () => {
    $('find-q').value = '';
    drawFind();
    $('find').showModal();
    $('find-q').focus();
  };
  $('find-x').onclick = () => $('find').close();
  $('find-q').oninput = drawFind;
  $('lib-q').oninput = $('lib-k').onchange = drawLib;
  $('skip').onclick = (e) => {
    e.preventDefault();
    $('main').focus();
    $('main').scrollIntoView();
  };
  new ResizeObserver(fit).observe($('v-tree'));
  route(false);
}
