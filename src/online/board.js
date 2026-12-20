// 鹈鹕飞骑 · 逆潮反击排行榜。游戏与独立页共用。
;(function () {
  'use strict';

  const cloud = window.PRCloud;
  const groups = {growth:'成长组', fair:'公平组'};
  const roomModes56 = {endless:'无限', adventure:'冒险 180s', quick:'挑战 60s'};
  const modes = {...roomModes56, weekly:'每周三岛'};
  const metrics = cloud.metricLabels;
  const roomMetrics56 = Object.fromEntries(Object.entries(metrics).filter(([key]) => key !== 'sprint'));
  const weeklyMetrics56 = {score:'三岛得分', sprint:'三岛竞速'};
  const categories = {score:'得分', time:'生存', voyages:'远征', bosses:'猎手', flawless:'完美', speed:'极速',
    cycle:'周目', totalDamage:'总伤害', peakDamage:'峰值秒伤', tide:'潮位', pacts:'高阶契约', counters:'高阶反制'};
  const units = {score:' 分', time:' 秒', voyages:' 圈', bosses:' 只', flawless:' 次',
    cycle:' 周目', totalDamage:' 点', peakDamage:' 点/秒', tide:' 级', pacts:' 份', counters:' 次', sprint:' 秒'};
  const headings = {score:'得分', time:'生存时间', voyages:'完成圈数', bosses:'击败总数', flawless:'无伤次数', speed:'击杀用时',
    cycle:'最高周目', totalDamage:'总有效伤害', peakDamage:'峰值秒伤', tide:'最高潮位', pacts:'高阶契约', counters:'高阶反制', sprint:'完赛用时'};
  const speed = metric => metric.startsWith('speed:');
  const family = metric => speed(metric) ? 'speed' : metric;
  const guidance = {
    score:'取单局最高得分。同分先比首领击杀数，再比最长连击。',
    time:'按单局生存时间排名，同秒数时得分高者优先。',
    voyages:'每击败一位地图首领完成一圈。隐藏首领不增加圈数。',
    bosses:'单局击败的地图首领和隐藏首领都计入猎手榜。',
    flawless:'从迎战到击败首领没有掉血，记一次无伤。按单局总次数排名。',
    cycle:'从第 1 周目出发。每完成 8 圈主线，最高周目加 1。隐藏战不计圈数，周目相同时得分高者优先。',
    totalDamage:'按单局累计的有效伤害排名，超过目标剩余耐久的部分不计入。同值时得分高者优先。',
    peakDamage:'取单局任意连续 1 秒内造成的最高有效伤害，单位为点/秒。同值时得分高者优先。',
    tide:'按单局已完成契约的最高潮位排名，最高 9 级。同潮位先比主线圈数，再比得分。',
    pacts:'按单局完成的 4 级及以上契约数量排名。至少完成 1 份才上榜。',
    counters:'只计算 4 级及以上契约场内的成功反制次数。至少成功反制 1 次才上榜。',
    sprint:'三岛通关用时越短越好。用时四舍五入至 0.1 秒，同档得分高者优先。',
    speed:'每位首领单独计时，取最快一次。用时越短越好，精确至毫秒。'
  };
  const periods = {week:'本周', season:'本赛季', all:'总榜'};
  const outfits = {hero:'骑手', skin:'皮肤', bike:'自行车', gun:'水炮'};
  const size = 20;
  const own = (obj, key) => obj && Object.prototype.hasOwnProperty.call(obj, key);
  const list = v => Array.isArray(v) ? v : [];
  const num = n => Number(n).toLocaleString('zh-CN');
  const pad = n => String(n).padStart(2, '0');
  const month = s => /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
  const week = s => /^week:\d{1,6}$/.test(s);
  const fairTour = v => v.group === 'fair' && v.mode === 'endless';
  const isWeekly56 = v => v.mode === 'weekly';
  const tours56 = v => isWeekly56(v) || v.mode === 'endless';
  const route56 = n => [0,3,6].map(offset => (Number(n) + offset) % 8);
  const islands56 = window.PRLeagueConfig.islandNames56;
  const guidance56 = view => isWeekly56(view) && view.metric === 'score' ?
    '连续通关三岛后，按单局最高得分排名。未通关或中途退赛不计名次。' : guidance[family(view.metric)];
  // 周次以北京时间的周一零时为界，显示日期也使用北京时间。
  const monday = n => new Date(Number(n)*604800000-259200000).toISOString().slice(0,10);
  const playerId = input => {
    const id = Number(input?.id ?? input);
    return Number.isSafeInteger(id) && id >= 1001 ? id : null;
  };
  const mine = row => !!cloud.player && row.id === cloud.player.id;
  const when = ms => {
    const d = new Date(ms);
    return d.getFullYear() + '/' + pad(d.getMonth()+1) + '/' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  };
  const clock = seconds => {
    const minutes = Math.floor(seconds / 60);
    return (minutes >= 60 ? Math.floor(minutes/60) + ':' + pad(minutes%60) : minutes) + ':' + pad(seconds%60);
  };
  const raceTime57 = row => isWeekly56(row) ? cloud.sprintTime57(row.sprintMs57) : clock(row.seconds);
  function valueOfRun(row, metric) {
    if (speed(metric)) return row.times?.[metric.slice(6)] ?? row.milliseconds;
    if (metric === 'sprint') return cloud.sprintTicks57(row.sprintMs57);
    return row[metric === 'time' ? 'seconds' : metric];
  }
  function mark(row, metric) {
    const value = valueOfRun(row, metric);
    if (speed(metric)) return cloud.lapTime(value);
    return metric === 'time' || metric === 'sprint' ? raceTime57(row) : num(value);
  }
  function gapLabel(me, above, metric) {
    const a = valueOfRun(me, metric), b = valueOfRun(above, metric);
    if (metric === 'tide' && a === b && above.voyages > me.voyages) return '潮位相同，上一名多完成 ' + num(above.voyages - me.voyages) + ' 圈';
    if (metric === 'sprint' && a === b) return above.score > me.score ?
      '用时同档，上一名多得 ' + num(above.score - me.score) + ' 分' :
      above.finishedAt < me.finishedAt ? '用时同档、得分相同，上一名更早入榜' : '用时同档，得分和入榜时间相同';
    if (a === b) return '与上一名的' + headings[family(metric)] + '相同';
    if (metric === 'sprint') return '距上一名 ' + ((a - b) / 10).toFixed(1) + ' 秒';
    if (speed(metric)) return '比上一名慢 ' + num(a - b) + ' 毫秒';
    return '距上一名还差 ' + num(b - a) + units[metric];
  }
  const rules = item => [groups[item.group], modes[item.mode], isWeekly56(item) && item.metric === 'sprint' ? '竞速' : metrics[item.metric]].join(' · ');
  const periodName = value => week(value) ? monday(value.slice(5)) + ' 周赛' : periods[value] || value + ' 赛季';
  const webPage = () => document.body.dataset.prPage === 'board';
  let ui = null;

  // 昵称、房名、错误消息等一律作为文本节点插入。
  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    for (const child of children.flat()) {
      if (child != null && child !== false) node.append(child);
    }
    return node;
  }
  const div = (cls, ...items) => el('div', cls, ...items);
  const span = (cls, ...items) => el('span', cls, ...items);
  const note = text => el('p', 'pb-note', text);
  const title = text => el('h2', '', text);
  const actions = (...items) => div('pb-actions', ...items);
  const line = (...items) => div('pb-line', ...items);
  const chip = text => span('pb-chip', text);
  const field = (text, control) => el('label', 'pb-field', span('', text), control);
  const paths = {
    trophy:'M6 3h12v7a6 6 0 0 1-12 0ZM6 5H2v2q0 5 5 5M18 5h4v2q0 5-5 5M12 16v4M7 21h10',
    world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
    rooms:'M14 21v-2a6 6 0 0 0-12 0v2M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM17 4a4 4 0 0 1 0 7M17 14q5 1 5 7',
    profile:'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 21c1-9 17-9 18 0',
    close:'M6 6l12 12M6 18 18 6', back:'M20 12H4m7-7-7 7 7 7', next:'m9 5 7 7-7 7',
    refresh:'M21 5v6h-6M3 19v-6h6M4 8a9 9 0 0 1 17 3M20 16a9 9 0 0 1-17-3',
    find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
    share:'M12 15V2m-5 5 5-5 5 5M6 11H3v10h18V11h-3',
    play:'M6 3v18l14-9Z', add:'M12 4v16M4 12h16',
    flag:'M4 22V3q4-2 8 0t8 0v10q-4 2-8 0t-8 0', copy:'M8 8h13v13H8ZM4 16H3V3h13v1',
    lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 15v2'
  };
  function svgNode(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }
  function icon(name) {
    const svg = svgNode('svg', {viewBox:'0 0 24 24', class:'pb-icon', 'aria-hidden':'true'});
    svg.append(svgNode('path', {d:paths[name]}));
    return svg;
  }
  function button(label, click, cls = '', symbol) {
    const b = el('button', 'pb-btn ' + cls, symbol && icon(symbol), label);
    b.type = 'button';
    if (click) b.addEventListener('click', click);
    return b;
  }
  function round(symbol, text, onClick) {
    const b = button(null, onClick, 'pb-round', symbol);
    b.setAttribute('aria-label', text);
    b.title = text;
    return b;
  }
  function input(label, type = 'text', value = '') {
    const item = el('input');
    item.type = type;
    item.setAttribute('aria-label', label);
    item.autocomplete = 'off';
    item.spellcheck = false;
    item.value = value;
    item.required = true;
    return item;
  }
  function select(items, value, label) {
    const box = el('select');
    box.setAttribute('aria-label', label);
    for (const [id, text] of Object.entries(items)) box.add(new Option(text, id, false, id === value));
    return box;
  }
  function form(cls, submit, onSubmit, ...parts) {
    const node = el('form', cls, ...parts);
    submit.type = 'submit';
    node.addEventListener('submit', e => {
      e.preventDefault();
      if (!submit.disabled) onSubmit();
    });
    return node;
  }
  function required(control, message) {
    if (control.value.trim()) return control.value.trim();
    control.focus();
    toast(message, true);
    return '';
  }
  function focus(node) {
    if (node?.isConnected) node.focus({preventScroll:true});
  }
  function toast(message, error = false) {
    clearTimeout(ui.timer);
    ui.toast.classList.toggle('pb-error', error);
    ui.toast.textContent = message;
    ui.toast.hidden = false;
    const node = ui.toast;
    ui.timer = setTimeout(() => { node.hidden = true; }, error ? 6500 : 3600);
  }
  const failure = e => e?.message || '连接中断，请稍后再试。';
  async function perform(control, request, done) {
    if (control.disabled || !control.isConnected) return;
    control.disabled = true;
    control.setAttribute('aria-busy', 'true');
    try {
      const result = await request();
      if (control.isConnected && done) done(result);
    } catch (e) {
      if (control.isConnected && e?.name !== 'AbortError') toast(failure(e), true);
    } finally {
      control.disabled = false;
      control.removeAttribute('aria-busy');
    }
  }
  function empty(heading, copy, ...buttons) {
    return div('pb-empty', icon('flag'), title(heading), note(copy), buttons.some(Boolean) ? actions(...buttons) : null);
  }
  // 换榜、翻页、关闭时旧容器被移除，迟到的响应不会改写下一页。
  async function load(host, path, render) {
    const waiting = div('pb-wait', icon('refresh'), '正在读取…');
    waiting.setAttribute('role', 'status');
    host.replaceChildren(waiting);
    try {
      const result = await cloud.api(path);
      if (waiting.isConnected) render(result);
    } catch (e) {
      if (!waiting.isConnected) return;
      const retry = button('重新加载', () => load(host, path, render), 'pb-primary', 'refresh');
      host.replaceChildren(empty('暂时无法读取', failure(e), retry));
    }
  }

  function hideSheet() {
    if (!ui?.sheet) return;
    const {box, trigger} = ui.sheet;
    ui.sheet = null;
    box.remove();
    ui.shell.inert = false;
    focus(trigger?.isConnected ? trigger : ui.main);
  }
  function sheet(heading, ...items) {
    const trigger = ui.sheet?.trigger || document.activeElement;
    hideSheet();
    const exit = round('close', '关闭面板', hideSheet);
    const panel = div('pb-panel', line(title(heading), exit), ...items);
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', heading);
    panel.setAttribute('aria-modal', 'true');
    const box = div('pb-shade', panel);
    box.addEventListener('click', e => { if (e.target === box) hideSheet(); });
    ui.sheet = {box, trigger};
    ui.shell.inert = true;
    ui.root.append(box);
    focus(exit);
  }
  function close() {
    if (!ui) return;
    const {root, origin, timer} = ui;
    ui = null;
    clearTimeout(timer);
    if (root.open && root.close) root.close();
    root.remove();
    focus(origin);
    window.dispatchEvent(new Event('pr-board-close'));
  }
  function exitBoard() {
    close();
    if (webPage()) window.location.assign('../');
  }
  function skip() {
    cloud.skip();
    exitBoard();
  }
  function escape(e) {
    e.preventDefault();
    e.stopPropagation();
    if (ui?.sheet) hideSheet();
    else exitBoard();
  }
  function header(view) {
    const nav = el('nav', 'pb-nav');
    nav.setAttribute('aria-label', '排行榜导航');
    const tabs = [
      ['world','世界榜', () => go(ui.world)],
      ['rooms','好友房', () => go({tab:'rooms'})],
      ['profile','骑手档案', () => go({tab:'profile'})]
    ];
    for (const [tab, label, click] of tabs) {
      const b = button(label, click, '', tab);
      if (view.tab === tab) b.setAttribute('aria-current', 'page');
      nav.append(b);
    }
    const user = button(span('pb-cut', cloud.player ? cloud.player.name : '注册 / 找回'),
      () => identity(), 'pb-user', 'lock');
    user.title = cloud.player ? '管理骑手证' : '注册或找回骑手证';
    if (view.tab === 'identity') user.setAttribute('aria-current', 'page');
    const brand = div('pb-brand', span('pb-emblem', icon('trophy')),
      div('', span('', 'PELICAN RUSH  /  V5.9'), el('h1', '', '逆潮反击排行榜')));
    ui.head.replaceChildren(brand, nav, user,
      round(webPage() ? 'back' : 'close', webPage() ? '返回官网' : '关闭排行榜', exitBoard));
  }
  function pending() {
    if (!cloud.player || !cloud.pending()) return;
    const b = button('重新同步', () => perform(b, () => cloud.retry(), counts => {
      go(ui.view, true);
      const result = ['已入榜 ' + counts.accepted + ' 局'];
      if (counts.review) result.push('待复核 ' + counts.review + ' 局');
      if (counts.unranked) result.push('未上榜 ' + counts.unranked + ' 局');
      if (counts.rejected) result.push('未接收 ' + counts.rejected + ' 局');
      if (cloud.pending()) result.push('待补交 ' + cloud.pending() + ' 局');
      toast(result.join(' · '));
    }), '', 'refresh');
    ui.main.append(div('pb-sync', span('', num(cloud.pending()) + ' 局待同步'), b));
  }
  function back(view, label = '返回') {
    return button(label, () => go(view, true), 'pb-link', 'back');
  }
  function go(view, restore = false) {
    if (ui.view) ui.view.top = ui.scroll.scrollTop;
    hideSheet();
    ui.toast.hidden = true;
    ui.view = view;
    ui.account = cloud.player?.id;
    if (view.tab === 'world') ui.world = view;
    header(view);
    const host = div('pb-stack');
    ui.main.replaceChildren();
    ui.scroll.scrollTop = 0;
    focus(ui.main);
    if (cloud.offline) {
      if (!cloud.configured) {
        ui.main.append(empty('V5.9 排行榜尚未开放', '在线服务地址待配置，当前只保存本机战绩。',
          button(webPage() ? '返回官网' : '返回游戏', exitBoard)));
        return;
      }
      const link = el('a', 'pb-btn pb-primary', '打开官网游戏');
      link.href = isWeekly56(view) ? cloud.playURL + '?mode=weekly&group=fair&period=week&metric=' + view.metric : cloud.playURL;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      ui.main.append(empty('当前为离线版', '在线排名、骑手档案和好友房在官网开放。', link,
        ui.first && !cloud.player ? button('跳过，离线游玩', skip) : button('返回', exitBoard)));
      return;
    }
    pending();
    ui.main.append(host);
    const settled = () => { if (restore && host.isConnected) ui.scroll.scrollTop = view.top || 0; };
    if (view.tab === 'identity') renderIdentity(host, view);
    else if (view.tab === 'profile') profile(host, view, settled);
    else if (view.tab === 'rooms' && !view.room) rooms(host, view, settled);
    else leaderboard(host, view, settled);
  }
  function world(options = {}) {
    const mode = own(modes, options.mode) ? options.mode : 'endless';
    if (mode === 'weekly') return {tab:'world', group:'fair', mode, period:'week',
      metric:own(weeklyMetrics56, options.metric) ? options.metric : 'score', player:playerId(options.player), page:1};
    const historical = mode === 'endless' && options.group === 'fair' && week(options.period);
    const period = own(periods, options.period) || month(options.period) || historical ? options.period : 'season';
    return {tab:'world', group:options.group === 'fair' ? 'fair' : 'growth', mode,
      metric:mode === 'endless' && own(roomMetrics56, options.metric) ? options.metric : 'score', period,
      player:playerId(options.player), page:1};
  }
  function roomView(room, player) {
    return {...world({...room, period:'all', player}), tab:'rooms', room};
  }
  function open(options = {}) {
    // 独立页从地址恢复完整赛程。三岛只显示开局周的当前榜，不走公平无限历史周次。
    if (!ui && webPage() && !options.invite && !options.room) {
      const q = new URLSearchParams(location.search);
      if ((q.get('mode') === 'weekly' || own(metrics, q.get('metric'))) && (!q.has('tab') || q.get('tab') === 'world')) {
        options = {...options, tab:'world', group:q.get('group') || options.group,
          mode:q.get('mode') || options.mode, metric:q.get('metric'),
          period:q.get('period') || options.period, player:q.get('player') || options.player};
      }
    }
    if (!ui) {
      const root = el('dialog');
      root.id = 'prBoard';
      root.setAttribute('aria-label', '鹈鹕飞骑在线排行榜');
      const head = div('pb-head');
      const main = div('pb-main');
      main.tabIndex = -1;
      const scroll = div('pb-scroll', main);
      const shell = div('pb-shell', div('pb-bar', head), scroll);
      const notice = div('pb-toast');
      notice.setAttribute('role', 'status');
      notice.hidden = true;
      ui = {root, shell, main, scroll, head, toast:notice, origin:document.activeElement};
      root.append(shell, notice);
      document.body.append(root);
      root.addEventListener('cancel', escape);
      root.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !e.isComposing) escape(e);
      });
      if (root.showModal) root.showModal();
      else root.setAttribute('open', '');
    }
    ui.first = !!options.first;
    const id = playerId(options.player);
    ui.world = world({...options, player:options.tab === 'profile' || options.room ? null : id});
    let target = ui.world;
    if (options.invite) target = {tab:'rooms', invite:String(options.invite).trim()};
    else if (options.tab === 'profile') target = {tab:'profile', player:id};
    else if (options.room?.code && !isWeekly56(options.room)) target = roomView(options.room, id);
    else if (options.tab === 'rooms') target = {tab:'rooms'};
    if (options.tab === 'identity' || (ui.first && !cloud.player && !options.tab && !options.invite)) {
      target = {tab:'identity', after:target};
    }
    go(target);
  }

  function identity(after = ui.view) {
    if (after.tab === 'identity') after = after.after;
    go({tab:'identity', after:after || ui.world});
  }
  // 本页的注册和找回会自行跳转。其他标签页切换身份或授权失效时清除旧的私有内容。
  window.addEventListener('pr-identity', () => {
    if (!ui) return;
    const current = ui;
    if (ui.account !== cloud.player?.id) hideSheet();
    setTimeout(() => {
      if (ui !== current || ui.account === cloud.player?.id) return;
      go(cloud.player ? {tab:'profile'} : {tab:'identity', after:ui.world});
      toast(cloud.player ? '已切换骑手。' : '请重新找回骑手身份。');
    }, 0);
  });
  function copyButton(text, label, control) {
    const b = button(label, () => perform(b, async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        if (control?.isConnected) {
          control.focus();
          control.select();
        }
        throw new Error('浏览器未允许复制，请选中文字手动复制。');
      }
    }, () => toast('已复制')), '', 'copy');
    return b;
  }
  function selectable(text, label) {
    const area = el('textarea', 'pb-selectable');
    area.readOnly = true;
    area.rows = 2;
    area.setAttribute('aria-label', label);
    area.value = text;
    area.spellcheck = false;
    return area;
  }
  // 仅本人点击后从本机读取，不写入档案、分享文字或 URL。
  function showRecovery() {
    let code;
    try { code = cloud.recovery(); } catch { toast('无法读取本机恢复码。', true); return; }
    if (!code) {
      sheet('我的恢复码', note('此设备没有保存恢复码。请在原设备上查看，或使用之前保存的副本。'));
      return;
    }
    const area = selectable(code, '我的恢复码');
    sheet('V5.3 至 V5.9 骑手恢复码', el('p', 'pb-warning', '七版共用这张骑手证。请私下保存完整恢复码，持码者可以接管你的骑手证。'),
      area, actions(copyButton(code, '复制恢复码', area), button('隐藏并关闭', hideSheet, 'pb-primary')));
  }
  function renderIdentity(host, view) {
    const me = cloud.player;
    const after = view.after || ui.world;
    const panel = div('pb-card pb-pass pb-stack',
      span('pb-kicker', icon('lock'), '逆潮反击  /  V5.9 骑手证'),
      title(me ? me.name + ' · #' + me.id : '登记你的骑手'),
      el('p', 'pb-edition', 'V5.3 至 V5.9 共用骑手证、昵称和恢复码。七版成绩、奖牌与好友房分开计算。V5.1 和 V5.2 的恢复码仅适用于旧站。'),
      note('参榜后会公开昵称、编号、成绩、精英击杀数和装扮。无限与每周三岛战报还显示专精、操作方式、反制统计及伤害来源。请避免填写真实姓名或联系方式。'));
    const name = input('骑手昵称', 'text', me?.name || '');
    const save = button(me ? '修改昵称' : '注册并继续', null, 'pb-primary');
    const nameForm = form('pb-stack', save, () => {
      const value = required(name, '请填写昵称。');
      if (!value || submit.disabled) return;
      if (me && value === me.name) return toast('昵称与当前相同。');
      perform(save, () => me ? cloud.rename(value) : cloud.register(value), () => {
        if (me) {
          go(view);
          toast('昵称已更新。');
        } else {
          ui.first = false;
          go(after);
          toast('注册成功。请在右上角的骑手证中查看并妥善保存恢复码。');
        }
      });
    }, field('公开昵称', name), actions(save, me && button('查看我的恢复码', showRecovery, '', 'lock')));
    panel.append(nameForm);
    if (me?.renamedAt) panel.append(note('上次改名 ' + when(me.renamedAt)));
    const recover = el('details', 'pb-details', el('summary', '', me ? '使用恢复码切换骑手' : '已有 V5.3 至 V5.9 骑手证？使用恢复码找回'));
    const code = input('V5.3 至 V5.9 恢复码', 'password');
    code.placeholder = 'PR53-…';
    code.autocomplete = 'new-password';
    code.autocapitalize = 'none';
    const submit = button(me ? '确认切换身份' : '找回并继续', null, 'pb-primary');
    recover.append(form('pb-stack', submit, () => {
      const value = required(code, '请填写恢复码。');
      if (!value || save.disabled) return;
      perform(submit, () => cloud.recover(value), () => {
        code.value = '';
        ui.first = false;
        go(me && !mine(me) ? {tab:'profile'} : after);
        sheet('已找回骑手证', el('p', 'pb-warning', '七版的旧恢复码都已失效。请妥善保存新恢复码，不要转发给他人。'),
          actions(button('查看新恢复码', showRecovery, 'pb-primary', 'lock'), button('稍后保存', hideSheet)));
      });
    }, note(me ? '切换前请保存当前骑手的恢复码。找回的骑手将获得新恢复码，旧码随即失效。' :
      '仅接受 PR53- 开头的完整恢复码。找回后请保存新码。'),
    field('V5.3 至 V5.9 恢复码', code), actions(submit)));
    recover.addEventListener('toggle', () => {
      nameForm.hidden = recover.open;
      if (!recover.open) code.value = '';
    });
    panel.append(recover, actions(ui.first && !me && button('跳过，离线游玩', skip, 'pb-link'),
      back(after, me ? '返回' : after.invite ? '返回邀请' : '暂不注册，去看看')));
    host.append(panel);
  }

  function sharePreview(heading, text, url, roomCode) {
    const link = selectable(url, '分享链接');
    const send = button('分享或复制', () => perform(send, () => cloud.share(text, url), result => {
      if (result === '已复制') toast(result);
    }), 'pb-primary', 'share');
    const qr = div('pb-qr');
    sheet(heading, el('p', 'pb-copy', text), qr, link,
      actions(send, copyButton(url, '复制链接', link), roomCode && copyButton(roomCode, '复制房间码')),
      note(roomCode ? '只把邀请发给好友。对方确认加入后才能查看房间榜。' :
        '分享内容只含上方文字和游戏链接。'));
    if (typeof window.PRQR === 'function') {
      try {
        Promise.resolve(window.PRQR(qr, url)).catch(() => { qr.hidden = true; });
      } catch { qr.hidden = true; }
    } else qr.hidden = true;
  }
  function shareRun(row, event) {
    if (!mine(row) || event.room) return;
    let period = isWeekly56(event) ? 'week' : event.period || 'all';
    if (period === 'week' && fairTour(event)) period = 'week:' + row.week53;
    if (period === 'season') period = new Date(row.finishedAt + 28800000).toISOString().slice(0,7);
    const label = isWeekly56(event) ? monday(row.week53) + ' 起的三岛周榜' : event.period ? periodName(period) : '历史最佳';
    const rank = row.rank ? '，第 ' + row.rank + ' 名' : '';
    const result = mark(row, event.metric) + (event.metric === 'time' || event.metric === 'sprint' || speed(event.metric) ? '' : units[event.metric]);
    const extra = isWeekly56(event) ? '三岛通关 · ' + num(row.score) + ' 分 · 用时 ' + raceTime57(row) :
      event.mode === 'endless' ? '完成 ' + num(row.voyages) + ' 圈 · ' + (row.tide ? '潮位 ' + row.tide + ' 级' : '未完成契约') +
        ' · 高阶契约 ' + num(row.pacts) + ' 份 · 高阶反制 ' + num(row.counters) + ' 次' : '';
    const url = new URL(cloud.playURL);
    url.search = new URLSearchParams({player:row.id, group:event.group, mode:event.mode, metric:event.metric, period});
    sharePreview('分享我的战绩', '我在《鹈鹕飞骑 V5.9》的战绩｜' + row.name + ' #' + row.id +
      '\n' + rules(event) + ' · ' + label + '\n' + result + rank + (extra ? '\n' + extra : '') +
      ' · 击败 ' + num(row.elites) + ' 只精英。来深海一起骑！', url.href);
  }
  function report(row) {
    const reason = el('textarea');
    reason.required = true;
    reason.rows = 4;
    reason.setAttribute('aria-label', '异常情况');
    const submit = button('提交举报', null, 'pb-danger', 'flag');
    sheet('举报异常战绩', note(row.name + ' #' + row.id + ' · ' + when(row.finishedAt)),
      form('pb-stack', submit, () => {
        const text = required(reason, '请说明异常情况。');
        if (text) perform(submit, () => cloud.api('/report', {run:row.run, reason:text}), () => {
          hideSheet();
          toast('举报已提交。');
        });
      }, field('请说明这局的异常情况，勿填写个人信息', reason),
      actions(submit, button('取消', hideSheet))));
  }

  // 在卡片挂载、有实际宽高后初始化每个骑手的画布。
  function portrait(row) {
    const box = span('pb-portrait');
    box.setAttribute('aria-hidden', 'true');
    const fallback = () => box.replaceChildren(icon('trophy'));
    requestAnimationFrame(() => {
      if (!box.isConnected) return;
      if (typeof window.PRPodium !== 'function') return fallback();
      try {
        Promise.resolve(window.PRPodium(box, row)).catch(fallback);
      } catch { fallback(); }
    });
    return box;
  }
  function podium(rows, event) {
    const stage = div('pb-podium');
    stage.setAttribute('aria-label', '前三名领奖台');
    const winner = rows.find(r => Number(r.rank) === 1);
    for (const place of [2, 1, 3]) {
      const row = rows.find(r => Number(r.rank) === place);
      if (!row) continue;
      let pace = '';
      if (event.metric === 'sprint' && winner) {
        const ticks = valueOfRun(row, 'sprint') - valueOfRun(winner, 'sprint');
        pace = place === 1 ? '本周最快' : ticks ? '+' + (ticks / 10).toFixed(1) + ' 秒' : '与榜首同档';
      }
      const card = button([
        portrait(row),
        span('pb-step', span('pb-medal', place), span('pb-cut', row.name),
          span('pb-result', mark(row, event.metric)), pace && span('pb-pace57', pace))
      ], () => details(row, event), 'pb-place pb-place-' + place);
      card.setAttribute('aria-label', '第 ' + place + ' 名，' + row.name + '，' + mark(row, event.metric) +
        (pace ? '，' + pace : '') + '，查看战绩');
      stage.append(card);
    }
    return stage;
  }
  function avatar(person) {
    const style = cloud.catalog?.hero?.[person.look?.hero];
    const node = span('pb-avatar', icon('profile'));
    if (/^#[a-f0-9]{6}$/i.test(style?.color)) node.style.setProperty('--pb-suit', style.color);
    if (/^#[a-f0-9]{6}$/i.test(style?.trim)) node.style.setProperty('--pb-trim', style.trim);
    return node;
  }
  function tags(names, cls = '') {
    return div('pb-tags ' + cls, names.map(name => chip(name)));
  }
  function lookOf(person) {
    const parts = [];
    for (const [key, label] of Object.entries(outfits)) {
      const item = cloud.catalog?.[key]?.[person.look?.[key]];
      if (item) parts.push(div('', span('pb-muted', label), el('b', '', item.name)));
    }
    return div('pb-outfit', parts);
  }
  function openProfile(id) {
    if (ui.view.tab === 'profile' && (ui.view.player || cloud.player?.id) === id) return hideSheet();
    go({tab:'profile', player:id, from:ui.view.tab === 'profile' ? ui.view.from : ui.view});
  }
  function stat(label, value) {
    return div('pb-stat', span('pb-muted', label), el('b', '', value));
  }
  // 战报中的两个紧凑字段由服务端以 JSON 字符串返回，仅按约定位置读取。
  function reportList56(raw, limit) {
    try { return list(typeof raw === 'string' ? JSON.parse(raw) : raw).slice(0, limit); }
    catch { return []; }
  }
  function pactDetails56(row) {
    const types = reportList56(row.counterTypes56, 3);
    const sources = reportList56(row.sources56, 6).filter(item =>
      Array.isArray(item) && typeof item[0] === 'string' && Number.isSafeInteger(item[1]) && item[1] >= 0);
    const device = row.device56 === 'touch' ? '触屏' : row.device56 === 'mouse' ? '键鼠' : '未记录';
    const pct = (part, whole) => whole > 0 ? Math.min(100, part / whole * 100) : 0;
    const windowPct = row.bossMs > 0 ? pct(row.vulnerableMs, row.bossMs).toFixed(1) + '%' : '—';
    const body = div('pb-report56',
      line(el('h3', '', '契约与反制'), chip(device + ' · ' + (row.spec56 || '尚无专精'))),
      row.mode === 'endless' && div('pb-tide57', Array.from({length:9}, (_, i) =>
        span((row.tide > i ? 'pb-passed57 ' : '') + (row.tide === i + 1 ? 'pb-peak57' : ''), i + 1))),
      div('pb-stats', stat('最高契约潮位', row.tide ? row.tide + ' 级' : '—'),
        stat('完成契约', num(row.contracts56)), stat('高阶契约', num(row.pacts)), stat('高阶反制', num(row.counters)),
        stat('反制机会', num(row.attempts56)), stat('射击打断', num(types[0] ?? 0)),
        stat('极限反击', num(types[1] ?? 0)), stat('环境反制', num(types[2] ?? 0))),
      note('高阶统计只计 4 级及以上契约场。三类反制次数统计整局。'),
      line(el('h3', '', '首领可攻击时间'), chip(windowPct)),
      note('可攻击 ' + cloud.lapTime(row.vulnerableMs) + ' ／ 首领战共 ' + cloud.lapTime(row.bossMs)));
    body.querySelector('.pb-tide57')?.setAttribute('aria-hidden', 'true');
    if (sources.length) {
      body.append(el('h3', '', '有效伤害来源'), note('最多展示 6 项，百分比按本局总有效伤害计算。'));
      for (const [label, value] of sources) {
        const ratio = pct(value, row.totalDamage);
        const bar = span('pb-fill56');
        bar.style.width = ratio + '%';
        body.append(div('pb-source56', line(span('', label), el('b', '', num(value) + ' · ' + ratio.toFixed(1) + '%')),
          div('pb-track56', bar)));
      }
    }
    return body;
  }
  function splits(row, event) {
    const times = isWeekly56(event) ? route56(row.week53).map(id => [id,row.times?.[id]]).filter(([,ms]) => ms > 0) :
      Object.entries(row.times || {});
    if (!times.length) return null;
    const cards = times.map(([id, ms]) => {
      const metric = 'speed:' + id;
      const info = [span('pb-text', cloud.bossNames[id], span('pb-muted', isWeekly56(event) ? islands56[id] : +id >= 8 ? '隐藏首领' : '地图首领')),
        span('pb-result', cloud.lapTime(ms))];
      const cls = 'pb-record' + (metric === event.metric ? ' pb-current-split' : '');
      if (event.room || isWeekly56(event)) return div(cls, info);
      return button([...info, icon('next')], () => go(world({...event, metric, player:row.id, period:event.period || 'all'})), cls);
    });
    return div('pb-stack', el('h3', '', isWeekly56(event) ? '三岛首领用时' : '本局各首领最快用时'), div('pb-grid pb-splits', cards));
  }
  function details(row, event) {
    const skillName = (dict, id) => own(dict, id) ? dict[id] : String(id);
    const skills = list(row.skills).map(s => skillName(cloud.skills, s.id) + ' Lv.' + s.level);
    const evolutions = list(row.evolutions).map(id => skillName(cloud.evolutions, id));
    const badges = list(row.badges);
    const tour = tours56(event);
    const person = button([avatar(row), span('pb-cut', row.name), span('pb-muted', '#' + row.id), icon('next')],
      () => openProfile(row.id), 'pb-person');
    sheet('单局战绩', line(person, row.rank ? chip('第 ' + row.rank + ' 名') : null),
      note((event.room ? '好友房 · ' : '') + rules(event) +
        (!event.room && event.period ? ' · ' + periodName(event.period) : '') + ' ／ ' + when(row.finishedAt)),
      fairTour(event) && note('本局使用 ' + monday(row.week53) + ' 开始的公平组航线。'),
      isWeekly56(event) && note(monday(row.week53) + ' 起的每周三岛 · 已通关，排名仅统计当周。首领战触发慢动作时，竞速钟随战斗减速。'),
      div('pb-stats', stat('得分', num(row.score)), stat(isWeekly56(event) ? '三岛竞速' : event.mode === 'endless' ? '生存时间' : '用时', raceTime57(row)),
        isWeekly56(event) && stat('生存时间（整秒）', clock(row.seconds)),
        event.mode==='endless'&&stat('最终流派', window.PRLeagueConfig.styles59[row.style59]||'未选择'),
        event.mode==='endless'&&stat('夺招', num(row.stolen59)+' 次 · '+(window.PRLeagueConfig.moves59[row.move59]||'未取得')),
        stat('完美重炮命中',num(row.perfect59)),stat('主炮弱点命中',num(row.weak59)+' / '+num(row.direct59)),
        stat('击败精英', num(row.elites)), stat('潮压齐射',num(row.volleys58)),
        stat('双刃技能',reportList56(row.mods58,2).map(k=>({boost:'极限增压',berserk:'狂暴机芯',glass:'玻璃大炮',cold:'极寒弹仓',storm:'风暴骑手',frame:'重型车架'})[k]).filter(Boolean).join('、')||'无'),
        stat('最长连击', num(row.combo)), stat('命中', num(row.hits)), stat('完美闪避', num(row.dodges)),
        stat('击败首领', num(row.bosses)), stat('骑行距离（米）', num(row.meters)),
        tour && stat(isWeekly56(event) ? '通关岛屿' : '完成圈数', num(row.voyages)),
        event.mode === 'endless' && stat('隐藏首领', num(row.bosses-row.voyages)),
        tour && stat('无伤击败', num(row.flawless)),
        event.mode === 'endless' && stat('最高周目', '第 ' + num(row.cycle) + ' 周目'),
        tour && stat('武器等级', 'Lv.' + row.weaponLevel),
        tour && stat('大招打断', num(row.interrupts)),
        tour && stat('损失生命', num(row.wounds) + ' 心'),
        tour && stat('恢复生命', num(row.healed) + ' 心'),
        tour && stat('护盾格挡', num(row.blocks)),
        tour && stat('总有效伤害', num(row.totalDamage)),
        tour && stat('峰值秒伤（点/秒）', num(row.peakDamage))),
      tour && pactDetails56(row), tour && splits(row, event),
      el('h3', '', '本局装扮'), lookOf(row),
      skills.length > 0 && el('h3', '', '技能构筑'), skills.length > 0 && tags(skills),
      evolutions.length > 0 && el('h3', '', '进化组合'), evolutions.length > 0 && tags(evolutions, 'pb-gold'),
      tour && !skills.length && !evolutions.length && note('这局没有记录技能或进化组合。'),
      badges.length > 0 && el('h3', '', '勋章'), badges.length > 0 && tags(badges, 'pb-gold'),
      actions(button('查看骑手档案', () => openProfile(row.id), '', 'profile'),
        mine(row) && !event.room && button('分享战绩', () => shareRun(row, event), 'pb-primary', 'share'),
        !mine(row) && row.run != null && button('举报异常', () => report(row), 'pb-link', 'flag')));
  }

  function searchBox(value, submit, label) {
    const id = input('骑手编号', 'text', value || '');
    id.inputMode = 'numeric';
    id.enterKeyHint = 'search';
    id.placeholder = '骑手编号';
    const search = button(label, null, '', 'find');
    return form('pb-search', search, () => {
      const raw = id.value.trim().replace(/^#/, '');
      if (!/^\d+$/.test(raw) || !playerId(raw)) {
        id.focus();
        return toast('请填写从 1001 起的数字编号。', true);
      }
      submit(playerId(raw));
    }, id, search);
  }
  function profile(host, view, settled) {
    const id = view.player || cloud.player?.id;
    const page = div('pb-stack');
    host.append(line(view.from ? back(view.from, '返回榜单') : title('骑手档案'),
      searchBox(id, openProfile, '查档案')), page);
    if (!id) {
      page.append(empty('还没有在线骑手证', '注册或找回后即可查看自己的历史最佳战绩和赛季奖牌。也可以直接按编号查看公开档案。',
        button('注册 / 找回', () => identity(), 'pb-primary')));
      return;
    }
    load(page, '/players/' + id, data => {
      const p = data.player;
      const medals = list(data.honors);
      const records = list(data.records).filter(r => !isWeekly56(r));
      const weeklyRecords = list(data.records).filter(isWeekly56);
      const badges = list(p.badges);
      const hero = div('pb-profile pb-card', portrait(p), div('pb-stack',
        line(title(p.name), chip('Lv.' + p.level + '  ·  #' + p.id)), lookOf(p),
        badges.length ? tags(badges, 'pb-gold') : note('暂未获得勋章。'),
        mine(p) && actions(button('改名与恢复码', () => identity(), '', 'lock'),
          button('查看我的世界排名', () => go({...ui.world, player:p.id, page:1})))));
      const wins = div('pb-card pb-stack', line(title('赛季奖牌'), chip((data.honorCount ?? medals.length) + ' 枚')));
      if (medals.length) {
        const award = m => button([
          span('pb-medal', m.rank), span('pb-text', el('b', '', m.season + ' · 第 ' + m.rank + ' 名'), span('pb-muted', rules(m))),
          icon('next')
        ], () => go(world({...m, period:m.season, player:p.id})), 'pb-honor pb-tone-' + m.rank);
        const grid = div('pb-grid', medals.map(award));
        wins.append(grid);
        let next = data.nextHonors;
        if (next) {
          const more = button('查看更早的奖牌', () => perform(more,
            () => cloud.api('/players/' + id + '/honors?page=' + next), page => {
              grid.append(...page.honors.map(award));
              next = page.nextHonors;
              if (!next) more.remove();
            }), 'pb-link');
          wins.append(more);
        }
      } else wins.append(note('暂未获得赛季奖牌。'));
      const recordCard56 = r => {
        const row = {...r, id:p.id, name:p.name};
        return button([span('pb-text', el('b', '', rules(r)), span('pb-muted', when(r.finishedAt) + ' · 精英 ' + num(r.elites))),
          span('pb-result', mark(r, r.metric)), icon('next')], () => details(row, r), 'pb-record');
      };
      const history = div('pb-stack', title('常规赛程历史最佳'), note('每个项目单独取最佳一局，首领极速按击杀用时从短到长排名。'));
      if (records.length) history.append(div('pb-grid', records.map(recordCard56)));
      else history.append(empty('还没有参赛记录', '完成对局并同步后，就能在这里查看成绩和本局构筑。',
        button('查看世界榜', () => go(ui.world))));
      const trio = div('pb-card pb-stack', line(title('每周三岛'), button('查看本周榜', () =>
        go(world({mode:'weekly', player:p.id})), 'pb-link', 'next')),
        weeklyRecords.length ? div('pb-grid', weeklyRecords.map(recordCard56)) : note('本周尚无三岛完赛记录。'));
      page.replaceChildren(hero, trio, wins, history);
      settled();
    });
  }

  function segments(label, options, selected, change) {
    const box = div('pb-segments');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', label);
    for (const [value, text] of Object.entries(options)) {
      const b = button(text, () => { if (selected !== value) change(value); });
      b.setAttribute('aria-pressed', String(selected === value));
      box.append(b);
    }
    return box;
  }
  function metricPicker(view, change) {
    if (isWeekly56(view)) return div('pb-events pb-weekly56',
      segments('每周三岛排行', weeklyMetrics56, view.metric, metric => change({metric})));
    const selected = family(view.metric);
    const row = div('pb-events', segments('排行指标', categories, selected, key =>
      change({metric:key === 'speed' ? view.lastSpeed || 'speed:0' : key})));
    if (selected === 'speed') {
      const bosses = select({}, view.metric, '选择极速击杀对象');
      for (const [start, end, label] of [[0,8,'地图首领'],[8,11,'隐藏首领']]) {
        const section = el('optgroup');
        section.label = label;
        for (let id = start; id < end; id++) {
          const key = 'speed:' + id;
          section.append(new Option(cloud.bossNames[id], key, false, view.metric === key));
        }
        bosses.append(section);
      }
      bosses.addEventListener('change', () => change({metric:bosses.value, lastSpeed:bosses.value}));
      row.append(bosses);
    }
    return row;
  }
  function filters(view) {
    const weekly = isWeekly56(view);
    function change(next) {
      const updated = {...view, ...next, page:1};
      if (speed(view.metric) && !next.lastSpeed) updated.lastSpeed = view.metric;
      if (isWeekly56(updated)) {
        if (!weekly) updated.beforeWeekly56 = {group:view.group, period:view.period, metric:view.metric, mode:view.mode};
        updated.group = 'fair';
        updated.period = 'week';
        updated.metric = weekly && own(weeklyMetrics56, updated.metric) ? updated.metric : 'score';
      } else if (weekly) {
        const old = view.beforeWeekly56;
        updated.group = old?.group || 'fair';
        updated.period = old?.period || 'week';
        updated.metric = updated.mode === old?.mode ? old.metric : 'score';
        delete updated.beforeWeekly56;
      } else if (updated.mode !== 'endless') updated.metric = 'score';
      if (week(updated.period) && !fairTour(updated)) updated.period = 'week';
      go(updated);
    }
    const time = weekly ? null : select({...periods, ...(month(view.period) || week(view.period) ? {[view.period]:periodName(view.period)} : {})},
      view.period, '时间范围');
    time?.addEventListener('change', () => change({period:time.value}));
    const deck = div('pb-filters',
      weekly ? div('pb-lock56', icon('lock'), '仅公平组') : segments('组别', groups, view.group, group => change({group})),
      segments('赛程', modes, view.mode, mode => change({mode})),
      div('pb-period', weekly ? span('pb-lock56', '本周世界榜') : time, round('refresh', '刷新排行榜', () => go(view, true))),
      tours56(view) && metricPicker(view, change));
    return {deck, time};
  }
  function rowButton(row, view) {
    const byScore = view.metric === 'score', byTide = view.metric === 'tide';
    const elite = num(row.elites);
    return button([
      span('pb-rank' + (row.rank <= 3 ? ' pb-tone-' + row.rank : ''), row.rank),
      span('pb-rider', avatar(row), span('pb-text', span('pb-cut', row.name),
        span('pb-sub', 'Lv.' + row.level + ' · #' + row.id, span('pb-mini57', ' · 精英 ' + elite)))),
      span('pb-extra pb-elite57', elite),
      span('pb-secondary', byScore ? raceTime57(row) : byTide ? num(row.voyages) : num(row.score)),
      span('pb-result', mark(row, view.metric)), icon('next')
    ], () => details(row, view), 'pb-row' + (mine(row) ? ' pb-self' : ''));
  }
  function pageControls(view, pages) {
    const prev = round('back', '上一页', () => go({...view, page:view.page-1, jump:true}));
    const next = round('next', '下一页', () => go({...view, page:view.page+1, jump:true}));
    prev.disabled = view.page === 1;
    next.disabled = view.page >= pages;
    const value = input('跳转页码', 'number', view.page);
    value.min = 1;
    value.max = pages;
    value.inputMode = 'numeric';
    const jump = button('跳转');
    return form('pb-pager', jump, () => go({...view, page:Number(value.value), jump:true}),
      prev, value, span('', '/ ' + num(pages)), jump, next);
  }
  function locate(row, view) {
    const page = Math.ceil(row.rank / size);
    return button('定位', () => go({...view, page, jump:row.id}), 'pb-link', 'find');
  }
  function standing(data, view) {
    const {me, above} = data;
    const account = cloud.player;
    const box = div('pb-card pb-standing', line(title('我的排名'),
      me ? locate(me, view) : account ? chip('#' + account.id) : null));
    if (me) {
      let message = '暂无相邻名次数据';
      if (me.rank === 1) message = '暂列榜首！';
      else if (above) message = gapLabel(me, above, view.metric);
      box.append(button([span('pb-big', '#' + me.rank), span('pb-result', mark(me, view.metric)), icon('next')],
        () => details(me, view), 'pb-my-run'), note(message));
      if (!view.room) box.append(button('分享我的战绩', () => shareRun(me, view), 'pb-link', 'share'));
    } else if (account) {
      const hint = isWeekly56(view) ? '本周连续通关三岛，一局可同时参加得分榜和竞速榜。' :
        speed(view.metric) ? '击败' + cloud.bossNames[view.metric.slice(6)] + '后，最快用时会显示在这里。' :
        !['time','score'].includes(view.metric) ? guidance[view.metric] :
        view.room ? '本房间还没有你的战绩。' : '你在这个榜单中还没有记录。';
      box.append(el('strong', '', '尚未上榜'), note(hint));
    } else {
      box.append(note('注册或找回骑手证后即可参榜，追踪自己的排名和分差。'),
        button('注册 / 找回', () => identity(), '', 'profile'));
      if (isWeekly56(view)) box.append(playButton(view));
    }
    if (!view.room && week(view.period)) {
      box.append(button('查看本周', () => go({...view, period:'week', page:1}), 'pb-primary'));
    } else if (!view.room && month(view.period)) {
      box.append(button('查看本赛季', () => go({...view, period:'season', page:1}), 'pb-primary'));
    } else if (account) {
      if (!view.room && !isWeekly56(view) && cloud.room) {
        const selected = matchingRoom(view);
        box.append(note(selected ? '本局同时参加好友房「' + selected.name + '」。' :
          '所选好友房的组别或赛程不同，本局只参加世界榜。'));
      }
      box.append(playButton(view));
    }
    return box;
  }

  // 两个入口共用的海湾灯塔，无外部图片或字体依赖。
  function beacon() {
    const svg = svgNode('svg', {class:'pb-beacon', viewBox:'0 0 176 134', preserveAspectRatio:'xMaxYMax meet', 'aria-hidden':'true'});
    const paint = (fill, d) => svg.append(svgNode('path', {fill, d}));
    svg.append(svgNode('circle', {cx:111, cy:61, r:45, fill:'#fff197'}));
    paint('#fffea8', 'M76 66 0 54v-6l76 12Zm8-5 83-20v7L84 67Z');
    paint('#19648b', 'M0 122 48 99l22 5 36-21 33 15 37-11v47H0Z');
    paint('#092c52', 'M54 117 68 72h-5v-6h5V50h-6l18-15 18 15h-6v16h5v6h-5l14 45Z');
    paint('#fffce0', 'M59 112 72 73h16l12 39Zm13-46V51h16v15Z');
    paint('#ff6c52', 'm69 82 22-2 3 10-29 3ZM72 47l8-7 8 7Z');
    paint('#123b60', 'M77 112V99h8v13ZM0 130l28-19 29 1 24-5 31 5 21 15 43-3v10H0Z');
    paint('#e2fdff', 'M8 28q10-3 15 4 5-8 16-6-11 2-16 11-6-7-15-9ZM42 12q7-2 11 3 3-6 11-4-7 1-11 8-4-5-11-7Z');
    return svg;
  }
  // 奖台后的浪线只画一次，位于骑手画布下方。
  function swell57() {
    const sea = svgNode('svg', {class:'pb-swell57', viewBox:'0 0 800 180', preserveAspectRatio:'none', 'aria-hidden':'true'});
    const crest = 'M-8 55Q64 9 159 37T342 48Q412 19 504 42T674 30Q740 6 808 24';
    sea.append(svgNode('path', {d:crest+'V180H-8Z', fill:'#006887', opacity:'.58'}));
    for (const [offset, color, width] of [[0,'#c4fff3',5],[10,'#70eddb',3],[29,'#1fb9be',8],[42,'#baf6f1',2]]) {
      sea.append(svgNode('path', {d:crest, transform:'translate(0 '+offset+')', fill:'none',
        stroke:color, 'stroke-width':width, opacity:'.68'}));
    }
    return sea;
  }
  function highlight(data, view) {
    const room = view.room;
    const lead = view.page === 1 && data.rows.length;
    let subtitle = '';
    if (room) subtitle = '房间截止 ' + when(room.endsAt);
    else if ((isWeekly56(view) || fairTour(view)) && (view.period === 'week' || week(view.period))) {
      subtitle = monday(data.week53) + ' 起 · 北京时间周一零时换线';
    }
    else if (view.period === 'season' && data.seasonEnd) subtitle = data.season + ' 赛季 · ' + when(data.seasonEnd) + ' 截止';
    else if (month(view.period)) subtitle = periodName(view.period);
    else if (data.now) subtitle = when(data.now) + ' 更新';
    const poster = div('pb-bay' + (lead ? '' : ' pb-compact'), beacon(), swell57(),
      div('pb-caption', span('pb-kicker', (room ? '好友房' : periodName(view.period)) + '  /  ' + rules(view)),
        el('h2', '', num(data.total) + ' 人上榜'), note(subtitle)),
      lead ? podium(data.rows, view) : null);
    return div('pb-overview', poster, standing(data, view));
  }
  function rankings(data, view, settled) {
    const pages = Math.max(1, Math.ceil(data.total / size));
    const box = div('pb-stack');
    const search = searchBox(view.player, player => go({...view, player, page:1, jump:true}), '查排名');
    const table = div('pb-table pb-card', line(title('排名明细'), search));
    let target = null;
    if (view.player) {
      const result = data.found;
      const reset = round('close', '清除查找', () => go({...view, player:null, jump:true}));
      const label = result ? '找到 #' + view.player : '#' + view.player + ' 当前未上榜';
      const tools = actions(result && locate(result, view), !view.room && button('看档案', () => openProfile(view.player), 'pb-link'), reset);
      table.append(div('pb-found', line(span('', label), tools), result && rowButton(result, view)));
    }
    if (data.rows.length) {
      table.append(div('pb-row pb-columns', span('', '排名'), span('', '骑手'), span('pb-extra pb-elite57', '击败精英'),
        span('pb-secondary', view.metric === 'score' ? '用时' : view.metric === 'tide' ? '主线圈数' : '得分'),
        span('', headings[family(view.metric)]), span('')));
      for (const row of data.rows) {
        const item = rowButton(row, view);
        if (view.jump === row.id) target = item;
        table.append(item);
      }
      if (pages > 1) table.append(pageControls(view, pages));
    } else {
      table.append(empty('暂无上榜成绩', isWeekly56(view) ? '本周还没有骑手通关三岛。' :
        view.room ? '房间成员完成对局并同步后，成绩会出现在这里。' : '可以切换时间、组别或赛程查看其他排名。'));
    }
    if (speed(view.metric) || view.metric === 'sprint') box.classList.add('pb-timed');
    if (view.metric === 'sprint') box.classList.add('pb-sprint57');
    if (view.metric === 'totalDamage' || view.metric === 'peakDamage') box.classList.add('pb-damage54');
    box.append(highlight(data, view), table);
    if (list(data.changes).length) {
      const updates = el('details', 'pb-card pb-details', el('summary', '', '榜单动态'));
      for (const row of data.changes) updates.append(rowButton(row, view));
      box.append(updates);
    }
    return {box, scrollToResult() {
      settled();
      if (!view.jump) return;
      delete view.jump;
      const node = target || table;
      if (target) {
        target.classList.add('pb-target');
        focus(target);
      }
      node.scrollIntoView({block:target ? 'center' : 'start'});
    }};
  }
  function leaderboard(host, view, settled) {
    const area = div('pb-stack');
    let time;
    if (view.room) {
      host.append(line(back({tab:'rooms'}, '所有好友房'), round('refresh', '刷新房间榜', () => go(view, true))));
      if (!cloud.player) {
        host.append(signInRoom());
        return;
      }
    } else {
      const controls = filters(view);
      const archiveLink = (version, play = false) => {
        const link = el('a', 'pb-link', 'V' + version + (play ? ' 游戏 ↗' : ' 榜 ↗'));
        link.href = new URL('../' + (play ? '' : 'leaderboard-') + 'v' + version + '/', cloud.playURL).href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        return link;
      };
      const archives = el('details', 'pb-archives57', el('summary', '', '更早版本'),
        div('pb-history57', ['5.7','5.6','5.5','5.4','5.3','5.2','5.1'].map(version =>
          div('', archiveLink(version,true), archiveLink(version)))));
      host.append(controls.deck, div('pb-editions57', note('各版独立排名，旧局从原版补交'),
        archiveLink('5.8',true), archiveLink('5.8'), archives));
      time = controls.time;
    }
    host.append(area);
    const {group, mode, metric, period, page, player, room} = view;
    const guide = div('pb-rule', chip(isWeekly56(view) ? weeklyMetrics56[metric] : metrics[metric]), note(guidance56(view)));
    if (group === 'fair' && mode === 'endless') {
      guide.append(note('公平无限每周使用同一条主路线，周一零时（北京时间）换线。这里的排名与每周三岛分开。'));
    } else if (isWeekly56(view)) {
      guide.append(note('5 级炮出发，最多 4 个基础技能、2 对进化，无隐藏航线。周一零时（北京时间）换线，按开局周统计。'));
    }
    area.before(guide);
    const query = new URLSearchParams({group, mode, metric, period, page, size});
    if (player) query.set('player', player);
    if (room) query.set('room', room.code);
    load(area, '/board?' + query, data => {
      const last = Math.max(1, Math.ceil(data.total / size));
      if (page > last) return go({...view, page:last});
      if (isWeekly56(view)) {
        guide.append(div('pb-route56', route56(data.week53).map((id, i) =>
          div('pb-island56', span('pb-order56', '0' + (i+1)), div('pb-text', el('b', '', islands56[id]),
            span('pb-muted', cloud.bossNames[id]))))));
      }
      if (time) {
        const archive = new Set(list(data.seasons).filter(s => month(s) && s !== data.season));
        if (month(period)) archive.add(period);
        time.length = 3;
        if (fairTour(view)) {
          const lastWeek = 'week:' + (data.currentWeek - 1);
          time.add(new Option('上周 · ' + monday(data.currentWeek - 1), lastWeek));
          if (week(period) && period !== lastWeek) time.add(new Option(periodName(period), period));
        }
        for (const key of [...archive].sort().reverse()) time.add(new Option(periodName(key), key));
        time.value = period;
      }
      if (room && data.room) {
        // 服务端房间规则优先于本机暂存的邀请摘要。
        const current = data.room;
        if (group !== current.group || mode !== current.mode || metric !== current.metric) {
          return go(roomView(current, player));
        }
        view.room = current;
      }
      const result = rankings(data, view, settled);
      if (room) result.box.prepend(roomCard(view.room, true));
      area.replaceChildren(result.box);
      result.scrollToResult();
    });
  }

  // 邀请摘要与成员榜使用不同的请求，预览不触发加入或绑定。
  const active = room => cloud.room?.code === room.code;
  const ended = room => Number(room.endsAt) <= Date.now();
  function matchingRoom(event) {
    if (isWeekly56(event)) return null;
    const room = cloud.room;
    return room && !ended(room) && room.mode === event.mode && room.group === event.group ? room : null;
  }
  function playButton(event) {
    const room = event.room || matchingRoom(event);
    const text = event.room ? '参加房间赛' : isWeekly56(event) ? (cloud.player ? '挑战每周三岛' : '游客挑战 · 不参榜') : '开始比赛';
    const b = button(text, () => {
      if (room && ended(room)) return toast('这个房间已结束。', true);
      perform(b, () => cloud.play({group:event.group, mode:event.mode, room:event.room || matchingRoom(event)}));
    }, 'pb-primary', 'play');
    if (room && ended(room)) {
      b.disabled = true;
      b.textContent = '房间已结束';
    }
    return b;
  }
  function inviteFriends(room) {
    const url = cloud.playURL + '?room=' + encodeURIComponent(room.code);
    sharePreview('邀请好友', '邀请你来《鹈鹕飞骑 V5.9》参加「' + room.name + '」\n' + rules(room) +
      '\n房间码 ' + room.code + ' · 截止 ' + when(room.endsAt), url, room.code);
  }
  function leaveRoom(room) {
    const b = button('确认退出', () => perform(b, async () => {
      await cloud.api('/leave', {code:room.code});
      if (active(room)) cloud.setRoom(null);
    }, () => {
      go({tab:'rooms'});
      toast('已退出房间。');
    }), 'pb-danger');
    sheet('退出好友房', note('确认退出「' + room.name + '」？退出后将无法查看该房间的榜单。'),
      actions(button('取消', hideSheet), b));
  }
  function roomSummary(room) {
    return div('pb-room-info', line(title(room.name),
      room.count != null && room.capacity != null && chip(room.count + ' / ' + room.capacity + ' 人')),
      el('b', '', rules(room)),
      note((ended(room) ? '已结束 · ' : '截止 ') + when(room.endsAt)));
  }
  function roomCard(room, current = false) {
    const chosen = active(room);
    const closed = ended(room);
    const selectRoom = () => {
      if (!chosen && ended(room)) return toast('这个房间已结束。', true);
      cloud.setRoom(chosen ? null : room);
      go(ui.view, true);
      toast(chosen ? '已取消参赛房间。' : '已选择「' + room.name + '」作为参赛房间。');
    };
    const full = room.count >= room.capacity;
    return div('pb-card pb-room' + (chosen ? ' pb-chosen' : ''),
      line(span('pb-kicker', icon('lock'), '房间码 ' + room.code),
        actions(chosen && chip('当前参赛房'), room.owner === cloud.player?.id && chip('我是房主'))),
      roomSummary(room),
      actions(!current && button('房间榜', () => go(roomView(room)), 'pb-primary', 'trophy'),
        (!closed || chosen) && button(chosen ? '取消绑定' : '设为参赛房', selectRoom),
        !closed && !full && button('邀请好友', () => inviteFriends(room), '', 'share'),
        button('退出房间', () => leaveRoom(room), 'pb-link')),
      current && !closed && note('仅成员可见。从这里开赛将选定此房间，并同时参加世界榜。'));
  }
  function signInRoom() {
    return empty('好友房仅成员可见', '注册或找回骑手证，即可创建房间或确认加入好友的房间。',
      button('注册 / 找回', () => identity(), 'pb-primary'));
  }
  function enterRoom(data) {
    cloud.setRoom(data.room);
    go(roomView(data.room));
    toast('已选择「' + data.room.name + '」作为参赛房间。');
  }
  function invitePreview(host, code, settled) {
    const body = div('pb-stack');
    host.append(line(back({tab:'rooms'}, '返回好友房'), title('房间邀请')), body);
    load(body, '/invite?code=' + encodeURIComponent(code), data => {
      const r = data.room;
      const panel = div('pb-card pb-pass pb-stack', span('pb-kicker', icon('lock'), '房间邀请 · ' + code), roomSummary(r));
      if (data.joined) panel.append(note('你已加入此房间。'),
        button('查看房间榜', () => go(roomView(r)), 'pb-primary', 'trophy'));
      else if (!cloud.player) panel.append(note('请先登记或找回 V5.3 至 V5.9 骑手证，再查看参赛资格。'),
        button('注册 / 找回', () => identity(), 'pb-primary'));
      else if (ended(r)) panel.append(note('该房间已经结束。'));
      else if (r.count >= r.capacity) panel.append(note('该房间已满员。'));
      else {
        const join = button('确认加入并设为参赛房', () => perform(join, () => cloud.api('/join', {code}), enterRoom), 'pb-primary');
        panel.append(note('加入后可查看成员排名，并将此房间设为当前参赛房。每局只能绑定一个好友房。'),
          actions(join, button('暂不加入', () => go({tab:'rooms'}))));
      }
      body.replaceChildren(panel);
      settled();
    });
  }
  function createRoom() {
    const name = input('房间名称');
    const group = select(groups, ui.world.group, '组别');
    const mode = select(roomModes56, isWeekly56(ui.world) ? 'endless' : ui.world.mode, '赛程');
    const metric = select(roomMetrics56, own(roomMetrics56, ui.world.metric) ? ui.world.metric : 'score', '排行指标');
    const hint = note('');
    const describe = () => { hint.textContent = guidance[family(metric.value)]; };
    metric.addEventListener('change', describe);
    function syncMetric() {
      metric.disabled = mode.value !== 'endless';
      if (metric.disabled) metric.value = 'score';
      describe();
    }
    syncMetric();
    mode.addEventListener('change', syncMetric);
    const days = input('持续天数', 'number', 7);
    const capacity = input('人数上限', 'number', 10);
    days.min = 1;
    days.max = 30;
    capacity.min = 2;
    capacity.max = 50;
    const submit = button('创建并设为参赛房', null, 'pb-primary', 'add');
    sheet('创建好友房', form('pb-stack', submit, () => {
      const value = required(name, '请填写房间名称。');
      if (!value) return;
      perform(submit, () => cloud.api('/rooms', {
        name:value, group:group.value, mode:mode.value, metric:metric.value,
        days:Number(days.value), capacity:Number(capacity.value)
      }), enterRoom);
    }, field('房间名称', name),
    div('pb-form-grid', field('组别', group), field('赛程', mode), field('排行指标', metric),
      field('持续天数（1–30）', days), field('人数上限（2–50）', capacity)),
    hint, note('创建后即可分享邀请码。每局可同时参加一个好友房和世界榜。'), actions(submit, button('取消', hideSheet))));
  }
  function rooms(host, view, settled) {
    if (view.invite) return invitePreview(host, view.invite, settled);
    const code = input('好友房邀请码');
    code.placeholder = '输入邀请码';
    code.autocapitalize = 'characters';
    const preview = button('查看邀请', null, '', 'find');
    host.append(div('pb-card pb-stack', line(title('好友房'),
      actions(cloud.player && button('创建房间', createRoom, 'pb-primary', 'add'),
        round('refresh', '刷新房间列表', () => go(view, true)))),
      form('pb-search', preview, () => {
        const value = required(code, '请填写邀请码。');
        if (value) go({tab:'rooms', invite:value});
      }, code, preview),
      note('房间榜仅成员可见。每局最多绑定一个好友房，成绩可同时计入世界榜。')));
    if (!cloud.player) {
      host.append(signInRoom());
      return;
    }
    const page = div('pb-stack');
    host.append(page);
    load(page, '/rooms', data => {
      const entries = list(data.rooms);
      if (entries.length) {
        page.replaceChildren(line(title('我的房间'), chip(entries.length + ' 间')),
          div('pb-grid', entries.map(r => roomCard(r))));
      } else page.replaceChildren(empty('还没有加入房间', '使用好友发来的邀请码，或创建一个新房间。'));
      settled();
    });
  }

  window.PRBoard = {open, close, isOpen:() => !!ui};
})();
