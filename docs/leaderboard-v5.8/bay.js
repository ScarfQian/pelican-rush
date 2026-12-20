;(() => {
'use strict';
const byId = id => document.getElementById(id);
const menu = byId('toggle');
if (menu) {
  const links = byId('route');
  function openMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    links.classList.toggle('shown', open);
  }
  menu.hidden = false;
  links.classList.add('collapsible');
  menu.onclick = () => openMenu(!links.classList.contains('shown'));
  links.onclick = () => openMenu(false);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && links.classList.contains('shown')) {
      openMenu(false);
      menu.focus();
    }
  });
}

function bindShare(buttonId, inputId, getUrl) {
  const share = byId(buttonId);
  if (!share) return;
  const label = share.querySelector('span');
  const original = label.textContent;
  const manual = byId(inputId);
  share.hidden = false;
  let timer;
  share.onclick = async () => {
    const url = getUrl();
    manual.hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({title: document.title, url});
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      label.textContent = '已复制链接';
      clearTimeout(timer);
      timer = setTimeout(() => label.textContent = original, 2600);
    } catch {
      manual.hidden = false;
      manual.value = url;
      manual.focus();
      manual.select();
    }
  };
}
bindShare('share', 'manual', () => new URL('../v5.8/?v=5.8.0', location.href).href);

const gallery = document.querySelector('#gallery');
if (gallery) {
  const shot = gallery.querySelector('img');
  const thumbs = gallery.querySelectorAll('button');
  for (const b of thumbs) {
    b.onclick = () => {
      shot.src = b.dataset.src;
      shot.alt = b.dataset.alt;
      for (const btn of thumbs) btn.setAttribute('aria-pressed', String(b === btn));
      gallery.querySelector('figcaption').textContent = b.dataset.alt;
    };
  }
}

// 独立页和首页预览共用分享参数，只转交受支持的选项。
function boardOptions(href) {
  const query = new URL(href).searchParams;
  if (query.get('mode') === 'weekly') return {tab: 'world', mode: 'weekly', group: 'fair', period: 'week', metric: query.get('metric') === 'sprint' ? 'sprint' : 'score'};
  const group = query.get('group') === 'fair' ? 'fair' : 'growth';
  const tab = query.get('tab');
  const invite = (query.get('invite') || query.get('room') || '').trim().toUpperCase();
  if (/^BAY-[A-F0-9]{10}$/.test(invite)) return {tab: 'rooms', group, invite};
  const id = query.get('player');
  if (/^[0-9]+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0) {
    return {tab: 'profile', group, player: Number(id)};
  }
  if (['identity', 'rooms', 'profile'].includes(tab)) return {tab, group};
  const period = query.get('period');
  const mode = ['adventure', 'quick'].includes(query.get('mode')) ? query.get('mode') : 'endless';
  const requested = query.get('metric') || 'score';
  const allowed = window.PRCloud?.metricLabels || {score: '得分', time: '时间'};
  const metric = mode === 'endless' && Object.prototype.hasOwnProperty.call(allowed, requested) ? requested : 'score';
  const options = {tab: 'world', group, mode, metric};
  if (['week', 'season', 'all'].includes(period) || (group === 'fair' && mode === 'endless' && /^week:\d{1,6}$/.test(period)) || /^\d{4}-(0[1-9]|1[0-2])$/.test(period)) options.period = period;
  return options;
}

if (document.body.dataset.prPage === 'board') {
  const reopen = byId('reopen-board');
  const status = byId('board-status');
  async function showBoard() {
    try {
      await window.PRBoard.open(boardOptions(location.href));
      status.textContent = '查看成长组和公平组的成绩，或邀请好友比一场。';
    } catch {
      status.textContent = '在线排行榜暂时无法打开，请检查网络后重试。';
    }
  }
  reopen.href = location.href;
  reopen.onclick = event => {
    if (!window.PRBoard?.open) return;
    event.preventDefault();
    showBoard();
  };
  bindShare('share-board', 'board-address', () => location.href);
  showBoard();
  return;
}

const islandList = byId('islandList');
if (islandList) {
  const buttons = [...islandList.querySelectorAll('button')];
  const selectIsland = target => {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(target === button));
      byId(button.getAttribute('aria-controls')).hidden = target !== button;
    }
  };
  for (const button of buttons) button.onclick = () => selectIsland(button);
  islandList.hidden = false;
  selectIsland(buttons[0]);
}
const glory = byId('glory');
if (!glory) return;
// 首页只在玩家主动选择时加载真实 3D 海湾。离屏即释放，避免持续占用图形资源。
const view57 = byId('seaView57');
if (view57) {
  let preview = null;
  function closeSea57() {
    preview?.remove();
    preview = null;
    view57.setAttribute('aria-pressed', 'false');
    view57.textContent = '看海湾实景';
  }
  view57.hidden = false;
  view57.onclick = () => {
    if (preview) return closeSea57();
    preview = document.createElement('iframe');
    preview.className = 'harbor57';
    preview.title = 'V5.8 海湾 3D 远景';
    preview.tabIndex = -1;
    preview.src = '../v5.8/?v=5.8.0&preview=1';
    view57.before(preview);
    view57.textContent = '返回骑手封面';
    view57.setAttribute('aria-pressed','true');
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting && preview) closeSea57();
    }).observe(view57.closest('.hero'));
  }
}
function chartWeek57() {
  const rows = byId('seaRoute57');
  if (!rows) return;
  const delta = Date.now() + 28800000 + 259200000;
  const week = Math.floor(delta / 604800000);
  if (rows.dataset.route !== String(week)) {
    rows.dataset.route = week;
    for (const row of rows.children) row.hidden = true;
    for (const n of [0,3,6]) {
      const row = rows.querySelector('[data-stage="'+(week+n)%8+'"]');
      if (row) { row.hidden = false; rows.append(row); }
    }
  }
  const h = Math.ceil((604800000 - delta % 604800000) / 3600000);
  byId('turn57').textContent = '每周一换线 · 还剩约 ' + (h>=24 ? Math.floor(h/24)+' 天 ' : '') + h%24 + ' 小时';
}
chartWeek57();
setInterval(chartWeek57,60000);
for (const [id, key] of [['gunDial57','gun'],['skillDial57','skill']]) {
  const control = byId(id);
  if (!control) continue;
  const show = () => {
    for (const section of document.querySelectorAll('[data-'+key+']')) section.hidden = section.dataset[key] !== control.value;
  };
  control.addEventListener('input', show);
  show();
}
async function tideBoard57() {
  const list = byId('tideTop57'), status = byId('tideLoad57');
  if (!list || !status) return;
  try {
    const result = await window.PRCloud.api('/board?group=growth&mode=endless&metric=tide&period=week&size=3');
    if (!Array.isArray(result?.rows)) throw new Error('排行榜未就绪');
    list.replaceChildren();
    for (const row of result.rows.slice(0,3)) {
      if (!Number.isSafeInteger(row.id) || typeof row.name !== 'string' || !row.tide) continue;
      const item = element('li'), link = element('a');
      link.href = '../leaderboard-v5.8/?player='+row.id+'&group=growth';
      link.append(element('bdi',row.name),element('strong','潮位 '+row.tide));
      item.append(link);list.append(item);
    }
    status.hidden = list.children.length > 0;
    status.textContent = '还没有骑手完成契约，第三圈起就能签约。';
  } catch {
    status.hidden = false;
    status.textContent = '暂时无法读取契约榜，请稍后再来。';
  }
}
tideBoard57();
const initial = boardOptions(location.href);
let group = initial.group;
let period = 'week';
const world = byId('glory-world');
const podium = byId('glory-podium');
const changes = byId('glory-changes');
const groups = glory.querySelectorAll('[data-group]');
const periods = glory.querySelectorAll('[data-period]');
const number = new Intl.NumberFormat('zh-CN');
const localTime = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
});

function selectBoard() {
  for (const button of groups) button.setAttribute('aria-pressed', String(button.dataset.group === group));
  for (const button of periods) button.setAttribute('aria-pressed', String(button.dataset.period === period));
  byId('glory-rule').textContent = group === 'growth'
    ? '带上骑手被动和永久强化，挑战更高分。'
    : '每周一更换统一航线。保留外观，使用基础属性比一场。';
  byId('glory-scope').textContent = period === 'week'
    ? '无限远征 · 个人本周最高分，按达成时间从近到远排列'
    : '无限远征 · 个人历史最高分，按达成时间从近到远排列';
  world.href = '../leaderboard-v5.8/?tab=world&group=' + group + '&period=' + period;
  byId('glory-rooms').href = '../leaderboard-v5.8/?tab=rooms&group=' + group;
  byId('glory-identity').href = '../leaderboard-v5.8/?tab=identity&group=' + group;
  byId('board-address').hidden = true;
  refresh();
}
for (const button of groups) button.onclick = () => {
  group = button.dataset.group;
  selectBoard();
};
for (const button of periods) button.onclick = () => {
  period = button.dataset.period;
  selectBoard();
};
bindShare('share-board', 'board-address', () => world.href);

// 保留真实链接，普通点击就地展开，另开标签页时进入独立页。
glory.addEventListener('click', event => {
  const link = event.target.closest('a[href*="leaderboard/?"]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !window.PRBoard?.open) return;
  event.preventDefault();
  const href = link.href;
  openPreview(href);
});
async function openPreview(href) {
  try {
    await window.PRBoard.open(boardOptions(href));
  } catch {
    location.assign(href);
  }
}

function element(tag, text) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  return el;
}
function profileLink(row) {
  const link = element('a');
  link.href = '../leaderboard-v5.8/?player=' + row.id + '&group=' + group;
  const name = element('bdi', row.name);
  name.title = row.name;
  link.append(name, element('strong', number.format(row.score) + ' 分'));
  return link;
}
function validResult(row) {
  return row && Number.isSafeInteger(row.id) && row.id > 0 && typeof row.name === 'string'
    && Number.isFinite(row.score) && row.score >= 0 && row.group === group && row.mode === 'endless';
}

let lastPodium;
const disposers = [];
function showPodium(rows) {
  // 只在上榜骑手或成绩发生变化时重建 3D 容器。
  const key = JSON.stringify(rows.map(r => [r.id, r.name, r.look, r.rank, r.score, r.level, r.group]));
  if (key === lastPodium) return;
  lastPodium = key;
  for (const dispose of disposers.splice(0)) dispose();
  podium.replaceChildren();
  for (const row of rows) {
    const item = element('li');
    item.className = 'gloryPlace' + row.rank;
    const link = profileLink(row);
    const model = element('div');
    model.className = 'gloryRider';
    model.setAttribute('aria-hidden', 'true');
    link.prepend(element('span', '第 ' + row.rank + ' 名'), model);
    item.append(link);
    podium.append(item);
    try {
      const dispose = window.PRPodium?.(model, row);
      if (typeof dispose === 'function') disposers.push(dispose);
    } catch {
      model.replaceChildren();
    }
  }
}
let lastChanges;
function showChanges(rows) {
  const key = JSON.stringify(rows.map(r => [r.id, r.name, r.group, r.score, r.finishedAt]));
  if (lastChanges === key) return;
  lastChanges = key;
  changes.replaceChildren();
  for (const row of rows) {
    const item = element('li');
    const link = profileLink(row);
    const date = new Date(row.finishedAt);
    if (row.finishedAt && Number.isFinite(date.getTime())) {
      const year = date.getFullYear() === new Date().getFullYear() ? '' : date.getFullYear() + '/';
      const time = element('time', year + localTime.format(date));
      time.dateTime = date.toISOString();
      time.title = date.toLocaleString('zh-CN');
      link.append(time);
    }
    item.append(link);
    changes.append(item);
  }
}

// 每组分别缓存周榜和总榜。周榜的一次响应同时供领奖台和本周动态使用。
const cache = {growth: {week: {}, all: {}}, fair: {week: {}, all: {}}};
const refreshMs = 90000;
let pollTimer, clockTimer;
function latestStats() {
  const {week, all} = cache[group];
  return all.data && (!week.data || all.data.now > week.data.now) ? all : week;
}
function countdown() {
  const {data, received} = latestStats();
  const clock = byId('glory-clock');
  if (!Number.isFinite(data?.seasonEnd) || !Number.isFinite(data.now)) {
    clock.textContent = '—';
    return;
  }
  const left = Math.ceil((data.seasonEnd - data.now - (Date.now() - received)) / 1000);
  const pad = n => String(Math.floor(n) % 60).padStart(2, '0');
  const hours = String(Math.floor(left / 3600) % 24).padStart(2, '0');
  clock.textContent = left <= 0 ? '等待新赛季' : Math.floor(left / 86400) + ' 天 ' + hours + ':' + pad(left / 60) + ':' + pad(left);
}
function showList(list, status, entry, records, emptyText) {
  list.hidden = !records.length;
  status.hidden = !list.hidden;
  if (list.hidden) status.textContent = entry.data ? emptyText : entry.failed ? '暂时无法获取成绩' : '正在读取成绩…';
}
function render() {
  const {week} = cache[group];
  const feed = cache[group][period];
  const data = week.data;
  const rows = (data?.rows || []).filter(r => validResult(r) && [1, 2, 3].includes(r.rank)).slice(0, 3);
  const recent = (feed.data?.changes || []).filter(validResult).slice(0, 5);
  const stats = latestStats().data;
  byId('glory-count').textContent = Number.isSafeInteger(stats?.participants) && stats.participants >= 0
    ? number.format(stats.participants) + ' 人' : '—';
  byId('glory-season').textContent = stats?.season ? stats.season + ' ' : '';
  countdown();
  showList(podium, byId('glory-week-status'), week, rows, '本周还没有骑手上榜，来抢第一名！');
  showList(changes, byId('glory-feed-status'), feed, recent, '这个组别暂无' + (period === 'week' ? '本周新高' : '历史纪录') + '。');
  showPodium(rows);
  showChanges(recent);
  const failed = week.failed || feed.failed;
  byId('glory-time').textContent = data ? '周榜更新于 ' + localTime.format(data.now ?? week.received) : '周榜尚未同步';
  const stale = (week.failed && week.data) || (feed.failed && feed.data);
  byId('glory-error').textContent = failed ? (stale ? '更新失败，保留上次同步的成绩。' : '暂时无法连接排行榜。') : '';
  byId('glory-retry').hidden = !failed;
}

async function load(selectedGroup, range) {
  const entry = cache[selectedGroup][range];
  entry.pending = true;
  entry.failed = false;
  entry.next = Date.now() + refreshMs;
  try {
    const data = await window.PRCloud.api('/board?group=' + selectedGroup + '&mode=endless&metric=score&period=' + range + '&size=3');
    if (!Array.isArray(data?.rows) || !Array.isArray(data.changes)) throw new Error('榜单格式无效');
    entry.data = data;
    entry.received = Date.now();
  } catch {
    entry.failed = true;
  } finally {
    entry.pending = false;
  }
  // 切换组别后，较慢的旧请求只写回对应缓存。
  if (!document.hidden && group === selectedGroup && (range === 'week' || period === range)) render();
}
function refresh(retry = false) {
  clearTimeout(pollTimer);
  clearInterval(clockTimer);
  if (document.hidden) return;
  const now = Date.now();
  let wait = refreshMs;
  for (const range of period === 'week' ? ['week'] : ['week', 'all']) {
    const entry = cache[group][range];
    if (!entry.pending && (!entry.next || entry.next <= now || (retry && entry.failed))) load(group, range);
    if (entry.next > now) wait = Math.min(wait, entry.next - now);
  }
  render();
  pollTimer = setTimeout(refresh, wait);
  clockTimer = setInterval(countdown, 1000);
}
byId('glory-retry').onclick = () => refresh(true);
document.addEventListener('visibilitychange', () => refresh());
selectBoard();
if (initial.tab !== 'world') {
  const link = new URL('../leaderboard-v5.8/', location.href);
  link.search = location.search;
  openPreview(link.href);
}
})();
