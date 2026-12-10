(function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var toastT;
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('show'); }, 1600); }

  function fitHeight() {
    var h = window.innerHeight;
    if (navigator.standalone) h = Math.max(h, screen.height);
    document.documentElement.style.setProperty('--apph', h + 'px');
  }
  fitHeight(); window.addEventListener('resize', fitHeight);

  var SURS = '王李张刘陈杨黄赵吴周徐孙马朱胡郭何林高罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤温康施文牛樊葛邢安齐易乔伍庞颜倪庄聂章鲁岳翟殷詹申欧耿关兰焦俞左柳甘祝包宁尚符舒阮柯纪梅童凌毕单季裴霍涂成苗谷盛曲翁冉骆蓝路游辛靳管柴蒙鲍华喻祁蒲房滕屈饶解牟艾尤阳时穆农司卓古吉缪简车项连芦麦褚娄窦戚岑景党宫费卜冷晏席卫米柏宗瞿桂全佟应臧闵苟邬边卞姬师和仇栾隋商刁沙荣巫寇桑郎甄丛仲虞敖巩明佘池查麻苑迟邝';
  var BOOK_KEYS = ['诗经', '楚辞', '乐府', '八大家', '庄子', '四书', '五经', '古文'];
  var F = load('nm.form', { booksVer: 3, surname: '王', gender: 'f', len: 2, books: BOOK_KEYS.slice(), strict: true, fixed: '', fixedPos: 1, pref: [], birth: '', btime: '' });
  if (F.booksVer !== 3) { ['庄子', '四书', '五经', '古文'].forEach(function (b) { if (F.books.indexOf(b) < 0) F.books.push(b); }); F.booksVer = 3; }
  var BLOCK = load('nm.block', ND.stock + '婉萱');
  var FAV = load('nm.fav', []);
  var R = null, surMore = false, tab = 'gen';
  function saveForm() { save('nm.form', F); }

  // ---------- 八字五行 ----------
  function baziInfo() {
    if (!F.birth) return null;
    var p = F.birth.split('-').map(Number), t = (F.btime || '12:00').split(':').map(Number);
    try {
      var l = Solar.fromYmdHms(p[0], p[1], p[2], t[0], t[1], 0).getLunar(), ec = l.getEightChar();
      var gz = [ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime()];
      var wxs = [ec.getYearWuXing(), ec.getMonthWuXing(), ec.getDayWuXing(), ec.getTimeWuXing()].join('');
      var cnt = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 };
      for (var i = 0; i < wxs.length; i++) if (cnt[wxs[i]] !== undefined) cnt[wxs[i]]++;
      var min = Math.min.apply(null, Object.keys(cnt).map(function (k) { return cnt[k]; }));
      var weak = Object.keys(cnt).filter(function (k) { return cnt[k] === min; });
      return { gz: gz, cnt: cnt, weak: weak, lunar: l.getYearInGanZhi() + '年' + l.getMonthInChinese() + '月' + l.getDayInChinese() };
    } catch (e) { return null; }
  }

  // ---------- 名字卡片 ----------
  function hl(line, chars) {
    return line.split('').map(function (c) { return chars.indexOf(c) >= 0 ? '<em>' + c + '</em>' : esc(c); }).join('');
  }
  function isFav(name) { return FAV.some(function (f) { return f.name === name; }); }
  function card(it, idx, kind) {
    var name = it.sur.map(function (x) { return x.c; }).join('') + it.given.map(function (x) { return x.c; }).join('');
    var g = it.given.map(function (x) { return x.c; }).join('');
    var wg = it.ev.wg;
    var src = it.line != null ? '<div class="src"><div class="ln">' + hl(it.line, g) + '</div><div class="from">' + esc(NE.srcLabel(ND.poems[it.pi])) + '</div></div>' : '';
    var chs = it.given.map(function (x) {
      return '<div class="ch"><span class="c">' + x.c + '</span><div class="d"><span>' + x.py + '</span><span class="wx wx-' + x.wx + '">' + x.wx + '</span> <span>康熙' + x.kx + '画</span><br>' + esc(x.m || '—') + '</div></div>';
    }).join('');
    var wgh = ['tian', 'ren', 'di', 'wai', 'zong'].map(function (k) {
      var w = wg[k]; return '<div class="l' + w.luck + '">' + w.label + '<b>' + w.n + '</b>' + w.txt + '</div>';
    }).join('') + '<div class="l' + wg.sancai.luck + '">三才<b>' + wg.sancai.wx + '</b>' + wg.sancai.txt + '</div>';
    return '<div class="nc">' +
      '<div class="nc-top"><div><div class="nc-name"><i>' + it.sur.map(function (x) { return x.c; }).join('') + '</i>' + g + '</div>' +
      '<div class="nc-py">' + it.sur.concat(it.given).map(function (x) { return x.py; }).join(' ') + '</div></div>' +
      '<div class="nc-right"><div class="score"><b>' + it.ev.score + '</b><small>综合</small></div>' +
        (kind === 'fav' ? '<button class="heart on" data-act="unfav" data-n="' + name + '" aria-label="取消收藏">♥</button>' :
          '<button class="heart' + (isFav(name) ? ' on' : '') + '" data-act="fav" data-i="' + idx + '" data-k="' + kind + '" aria-label="收藏">' + (isFav(name) ? '♥' : '♡') + '</button>') +
      '</div></div>' +
      src + '<div class="chs">' + chs + '</div><div class="wg">' + wgh + '</div>' +
      (it.ev.notes.length ? '<div class="notes">' + esc(it.ev.notes.join('；')) + '</div>' : '') +
      '<div class="nc-acts">' +
        '<button data-act="copy" data-n="' + name + '">复制</button>' +
      '</div></div>';
  }

  // ---------- 起名 ----------
  var shown = [];
  function renderGen() {
    var v = $('#v-gen');
    var list = surMore ? SURS.split('') : SURS.slice(0, 24).split('');
    var surChips = list.map(function (s) { return '<button class="chip' + (F.surname === s ? ' on' : '') + '" data-act="sur" data-v="' + s + '">' + s + '</button>'; }).join('') +
      (surMore ? NE.FU.map(function (s) { return '<button class="chip' + (F.surname === s ? ' on' : '') + '" data-act="sur" data-v="' + s + '">' + s + '</button>'; }).join('') : '');
    var bz = baziInfo();
    var bzHtml = bz ? '<div class="bz">八字 <b>' + bz.gz.join(' ') + '</b><br>农历' + bz.lunar + '<br>五行：' +
      ['金', '木', '水', '火', '土'].map(function (k) { return '<span class="wx wx-' + k + '">' + k + '</span>' + bz.cnt[k]; }).join('　') +
      '<br>较弱：' + bz.weak.join('、') + '（已自动勾选，可改）</div>' : '';
    var html = '<header class="topbar"><h1>Name · 起名</h1><p>名出诗书经典，兼顾五格音律</p></header><div class="scroll" id="genScroll">' +
      '<div class="card">' +
        '<div class="row"><div class="lab">姓氏<button class="more" data-act="surmore">' + (surMore ? '收起' : '更多姓氏 ›') + '</button></div>' +
          '<input class="inp" id="surInp" maxlength="2" value="' + esc(F.surname) + '" placeholder="输入姓氏，如：王、欧阳">' +
          '<div class="chips sur" style="margin-top:8px">' + surChips + '</div></div>' +
        '<div class="row"><div class="lab">性别</div><div class="seg">' +
          seg('gender', [['f', '女孩'], ['m', '男孩'], ['n', '不限']]) + '</div></div>' +
        '<div class="row"><div class="lab">姓名字数</div><div class="seg">' +
          seg('len', [[1, (F.surname.length > 1 ? '三字名' : '两字名') + '（单名）'], [2, (F.surname.length > 1 ? '四字名' : '三字名') + '（双名）']]) + '</div></div>' +
        '<div class="row"><div class="lab">取字出处<small>可多选</small></div><div class="chips">' +
          BOOK_KEYS.map(function (b) { return '<button class="chip' + (F.books.indexOf(b) >= 0 ? ' on' : '') + '" data-act="book" data-v="' + b + '">' + NE.BOOKS[b] + '</button>'; }).join('') + '</div></div>' +
        '<div class="row"><div class="lab">五格数理</div><div class="seg">' + seg('strict', [[true, '人格地格总格皆吉'], [false, '不限']]) + '</div></div>' +
      '</div>' +
      '<details class="card"' + (F.birth || F.fixed || F.pref.length ? ' open' : '') + '><summary class="lab" style="margin:0">更多选项<small>生辰五行 · 指定用字</small></summary>' +
        '<div class="row" style="margin-top:12px"><div class="lab">出生日期时间<small>用来推算八字五行，可不填</small></div>' +
          '<div class="inline"><input class="inp" type="date" id="bDate" value="' + esc(F.birth) + '"><input class="inp" type="time" id="bTime" value="' + esc(F.btime) + '" style="max-width:120px"></div>' + bzHtml + '</div>' +
        '<div class="row"><div class="lab">优先补五行<small>可多选</small></div><div class="chips">' +
          ['金', '木', '水', '火', '土'].map(function (k) { return '<button class="chip' + (F.pref.indexOf(k) >= 0 ? ' on' : '') + '" data-act="pref" data-v="' + k + '">' + k + '</button>'; }).join('') + '</div></div>' +
        '<div class="row"><div class="lab">指定用字<small>如辈分字，可不填</small></div><div class="inline">' +
          '<input class="inp" id="fixInp" maxlength="1" value="' + esc(F.fixed) + '" placeholder="一个字" style="max-width:110px">' +
          (F.len === 2 ? '<div class="seg" style="flex:1">' + seg('fixedPos', [[1, '放第一字'], [2, '放第二字']]) + '</div>' : '') + '</div></div>' +
      '</details>' +
      '<button class="btn" data-act="go">开 始 起 名</button>' +
      '<div id="genRes">' + resultsHtml() + '</div>' +
      '</div>';
    var sc = $('#genScroll'), top = sc ? sc.scrollTop : 0;
    v.innerHTML = html;
    $('#genScroll').scrollTop = top;
  }
  function seg(key, opts) {
    return opts.map(function (o) { return '<button class="' + (F[key] === o[0] ? 'on' : '') + '" data-act="seg" data-k="' + key + '" data-v="' + JSON.stringify(o[0]).replace(/"/g, '&quot;') + '">' + o[1] + '</button>'; }).join('');
  }
  function resultsHtml() {
    if (!R) return '';
    if (R.error) return '<div class="empty">' + esc(R.error) + '</div>';
    if (!R.list.length) return '<div class="empty">没有符合条件的名字<br>试试放宽条件：五格选“不限”、多选几个出处，或减少黑名单字</div>';
    return '<div class="res-hd"><span>共 <b>' + R.list.length + '</b> 个候选，已按评分和多样性排列</span></div>' +
      shown.map(function (it, i) { return card(it, i, 'gen'); }).join('') +
      (R.next < R.list.length ? '<button class="btn ghost" data-act="next">换 一 批</button>' : '');
  }
  function runGen() {
    var sur = ($('#surInp').value || '').trim();
    if (!sur) { toast('请先填写姓氏'); return; }
    F.surname = sur; F.fixed = ($('#fixInp') && $('#fixInp').value || '').trim(); saveForm();
    if (!F.books.length) { toast('至少选一个出处'); return; }
    $('#genRes').innerHTML = '<div class="loading">正在翻阅诗卷…</div>';
    setTimeout(function () {
      R = NE.generate({ surname: F.surname, gender: F.gender, len: F.len, books: F.books, strict: F.strict, block: BLOCK, fixed: F.fixed, fixedPos: F.fixedPos, pref: F.pref });
      if (!R.error) { var b = NE.batch(R.list, 0, 12); shown = b.items; R.next = b.next; }
      $('#genRes').innerHTML = resultsHtml();
      var el = $('#genRes'); $('#genScroll').scrollTo({ top: el.offsetTop - 10, behavior: 'smooth' });
    }, 30);
  }

  // ---------- 测名 ----------
  var T = { name: '', res: null };
  function renderTest() {
    var r = T.res, body = '';
    if (r && r.error) body = '<div class="empty">' + esc(r.error) + '</div>';
    else if (r) {
      var it = { sur: r.sur, given: r.given, ev: r.ev, line: r.hits[0] ? r.hits[0].line : null, pi: r.hits[0] ? r.hits[0].pi : 0 };
      T.item = it;
      body = card(it, 0, 'test') +
        (r.hits.length > 1 ? '<div class="card"><div class="lab">更多相关诗句</div>' + r.hits.slice(1).map(function (h) {
          return '<div class="src" style="margin-top:8px"><div class="ln">' + hl(h.line, r.given.map(function (x) { return x.c; }).join('')) + '</div><div class="from">' + esc(NE.srcLabel(ND.poems[h.pi])) + '</div></div>';
        }).join('') + '</div>' : '') +
        (!r.hits.length ? '<div class="hint" style="text-align:center">在诗经、楚辞、汉乐府和唐宋八大家诗词中没有找到同时含这两个字的句子</div>' : '');
    }
    $('#v-test').innerHTML = '<header class="topbar"><h1>测名</h1><p>看五格数理、音律、字义和出处</p></header><div class="scroll">' +
      '<div class="card"><div class="inline"><input class="inp" id="testInp" maxlength="4" placeholder="输入姓名，如：王素荣" value="' + esc(T.name) + '">' +
      '<button class="btn" data-act="test" style="width:auto;margin:0;padding:10px 18px;letter-spacing:0">测一测</button></div></div>' + body + '</div>';
  }

  // ---------- 收藏 ----------
  function favItem(f) {
    var r = NE.analyze(f.name);
    if (r.error) return null;
    return { sur: r.sur, given: r.given, ev: r.ev, line: f.line, pi: f.pi };
  }
  function renderFav() {
    var items = FAV.map(favItem).filter(Boolean);
    $('#v-fav').innerHTML = '<header class="topbar"><h1>收藏</h1><p>喜欢的名字放在这里，方便比较</p></header><div class="scroll">' +
      (items.length ? items.map(function (it, i) { return card(it, i, 'fav'); }).join('') : '<div class="empty">还没有收藏<br>在起名结果里点名字右上角的 ♡</div>') + '</div>';
  }

  // ---------- 设置 ----------
  function renderSet() {
    $('#v-set').innerHTML = '<header class="topbar"><h1>设置</h1><p>烂大街字黑名单与说明</p></header><div class="scroll">' +
      '<div class="card"><div class="lab">不要的字（烂大街字）<small>' + BLOCK.length + '个</small></div>' +
      '<textarea class="inp" id="blockInp">' + esc(BLOCK) + '</textarea>' +
      '<div class="hint">起名时不会用到这些字。直接增删文字即可，不用分隔。</div>' +
      '<div class="inline" style="margin-top:6px"><button class="btn" data-act="saveBlock" style="margin-top:6px">保存</button><button class="btn ghost" data-act="resetBlock" style="margin-top:6px">恢复默认</button></div></div>' +
      '<div class="card about"><h3>说明</h3>' +
      '名字取自《诗经》、楚辞、两汉乐府（含古诗十九首）、唐宋八大家（韩愈、柳宗元、欧阳修、苏洵、苏轼、苏辙、王安石、曾巩）的诗词，以及《庄子》、四书（论语、孟子、大学、中庸）、五经（尚书、礼记、周易、左传，诗经见上）和《古文观止》。两个字取自同一句，相邻或相近的更优先。<br>' +
      '五格按康熙字典笔画计算（繁体字形，部首按原部计，如氵算4画、艹算6画）；三才看天格人格地格五行生克。<br>' +
      '字的五行按部首字义推定，没有明显部首的按读音推定，各家说法不一，仅供参考；八字五行只统计四柱八字，不论旺衰。<br>' +
      '评分综合五格、三才、声调平仄、声母韵母、偏旁和出处，只是参考，最终还请凭自己的喜好。</div>' +
      '<div class="card about"><h3>数据来源</h3>诗词：Werneror/Poetry（MIT）；四书：chinese-poetry（MIT）；庄子、尚书、礼记、周易、左传、古文观止：维基文库；字义参考：chinese-xinhua（MIT）；历法：lunar-javascript（MIT）；笔画：Unicode Unihan。所有数据都在手机本地，不联网、不上传。</div>' +
      '</div>';
  }

  function render() {
    if (tab === 'gen') renderGen(); else if (tab === 'test') renderTest(); else if (tab === 'fav') renderFav(); else renderSet();
  }

  // ---------- 事件 ----------
  document.addEventListener('click', function (e) {
    var t = e.target.closest('.tab');
    if (t) {
      tab = t.dataset.tab;
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('active', x === t); });
      document.querySelectorAll('.view').forEach(function (x) { x.classList.toggle('active', x.id === 'v-' + tab); });
      render(); return;
    }
    var a = e.target.closest('[data-act]');
    if (!a) return;
    var act = a.dataset.act;
    switch (act) {
      case 'sur': F.surname = a.dataset.v; if (F.surname.length > 1 && F.len !== 1 && F.len !== 2) F.len = 1; saveForm(); renderGen(); break;
      case 'surmore': surMore = !surMore; renderGen(); break;
      case 'seg': F[a.dataset.k] = JSON.parse(a.dataset.v); saveForm(); renderGen(); break;
      case 'book':
        var i = F.books.indexOf(a.dataset.v);
        if (i >= 0) F.books.splice(i, 1); else F.books.push(a.dataset.v);
        saveForm(); renderGen(); break;
      case 'pref':
        var j = F.pref.indexOf(a.dataset.v);
        if (j >= 0) F.pref.splice(j, 1); else F.pref.push(a.dataset.v);
        saveForm(); renderGen(); break;
      case 'go': runGen(); break;
      case 'next':
        var b = NE.batch(R.list, R.next, 12); shown = b.items; R.next = b.next;
        $('#genRes').innerHTML = resultsHtml();
        $('#genScroll').scrollTo({ top: $('#genRes').offsetTop - 10, behavior: 'smooth' });
        break;
      case 'fav':
        var it = a.dataset.k === 'test' ? T.item : shown[+a.dataset.i];
        var name = it.sur.map(function (x) { return x.c; }).join('') + it.given.map(function (x) { return x.c; }).join('');
        if (isFav(name)) { FAV = FAV.filter(function (f) { return f.name !== name; }); toast('已取消收藏'); }
        else { FAV.unshift({ name: name, line: it.line, pi: it.pi }); toast('已收藏'); }
        save('nm.fav', FAV);
        a.classList.toggle('on', isFav(name)); a.textContent = isFav(name) ? '♥' : '♡';
        break;
      case 'unfav': FAV = FAV.filter(function (f) { return f.name !== a.dataset.n; }); save('nm.fav', FAV); renderFav(); break;
      case 'copy':
        var n = a.dataset.n;
        if (navigator.clipboard) navigator.clipboard.writeText(n).then(function () { toast('已复制：' + n); }, function () { toast(n); });
        else toast(n);
        break;
      case 'test':
        T.name = ($('#testInp').value || '').trim(); T.res = T.name ? NE.analyze(T.name) : null; renderTest(); break;
      case 'saveBlock':
        BLOCK = ($('#blockInp').value || '').replace(/[^一-鿿]/g, '');
        BLOCK = BLOCK.split('').filter(function (c, k, arr) { return arr.indexOf(c) === k; }).join('');
        save('nm.block', BLOCK); R = null; toast('已保存'); renderSet(); break;
      case 'resetBlock': BLOCK = ND.stock + '婉萱'; BLOCK = BLOCK.split('').filter(function (c, k, arr) { return arr.indexOf(c) === k; }).join(''); save('nm.block', BLOCK); toast('已恢复默认'); renderSet(); break;
    }
  });
  document.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'bDate' || id === 'bTime') {
      F[id === 'bDate' ? 'birth' : 'btime'] = e.target.value;
      var bz = baziInfo();
      if (bz) F.pref = bz.weak.slice();
      saveForm(); renderGen();
    } else if (id === 'surInp') { F.surname = e.target.value.trim(); saveForm(); renderGen(); }
    else if (id === 'fixInp') { F.fixed = e.target.value.trim(); saveForm(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'testInp') { e.preventDefault(); T.name = e.target.value.trim(); T.res = T.name ? NE.analyze(T.name) : null; renderTest(); }
  });

  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
