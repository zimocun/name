// 起名引擎：五格、三才、音律、字形、五行
(function () {
  var C = ND.chars;
  // 八十一数理：[吉凶 2吉 1半吉 0凶, 名称]
  var L81 = [null,
    [2, '太极之数'], [0, '两仪之数'], [2, '三才之数'], [0, '四象之数'], [2, '五行之数'], [2, '六爻之数'], [2, '七政之数'], [2, '八卦之数'], [0, '大成之数'], [0, '终结之数'],
    [2, '旱苗逢雨'], [0, '掘井无泉'], [2, '春日牡丹'], [0, '破兆之数'], [2, '福寿双全'], [2, '厚重载德'], [2, '刚强之数'], [2, '铁镜重磨'], [0, '多难之数'], [0, '屋下藏金'],
    [2, '明月中天'], [0, '秋草逢霜'], [2, '壮丽之数'], [2, '掘藏得金'], [2, '荣俊之数'], [0, '变怪之数'], [1, '增长之数'], [0, '阔水浮萍'], [2, '智谋之数'], [1, '非运之数'],
    [2, '春日花开'], [2, '宝马金鞍'], [2, '旭日升天'], [0, '破家之数'], [2, '高楼望月'], [1, '波澜重叠'], [2, '猛虎出林'], [1, '磨铁成针'], [2, '富贵荣华'], [0, '退安之数'],
    [2, '有德之数'], [0, '寒蝉在柳'], [0, '散财之数'], [0, '烦闷之数'], [2, '顺风之数'], [0, '浪里淘金'], [2, '点石成金'], [2, '古松立鹤'], [1, '转变之数'], [0, '小舟入海'],
    [1, '沉浮之数'], [2, '达眼之数'], [0, '曲卷难星'], [0, '石上栽花'], [1, '善恶之数'], [0, '浪里行舟'], [2, '日照春松'], [1, '晚行遇月'], [0, '寒蝉悲风'], [0, '无谋之数'],
    [2, '牡丹芙蓉'], [0, '衰败之数'], [2, '舟出平海'], [0, '非命之数'], [2, '巨流归海'], [0, '岩头步马'], [2, '顺风通达'], [2, '顺风吹帆'], [0, '非业之数'], [0, '残菊逢霜'],
    [1, '石上金花'], [0, '劳苦之数'], [1, '无勇之数'], [0, '残菊经霜'], [1, '退守之数'], [0, '离散之数'], [1, '半吉之数'], [1, '晚苦之数'], [0, '云头望月'], [0, '遁吉之数'],
    [2, '万物回春']];
  var LUCK_TXT = ['凶', '半吉', '吉'];
  var WX5 = ['水', '木', '木', '火', '火', '土', '土', '金', '金', '水']; // 尾数 0-9
  var SHENG = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

  var FU = ['欧阳', '司马', '上官', '诸葛', '东方', '皇甫', '尉迟', '公孙', '慕容', '长孙', '宇文', '司徒', '夏侯', '令狐', '端木', '独孤', '南宫', '西门', '澹台', '万俟', '轩辕', '呼延', '百里', '东郭', '闻人', '申屠', '太史', '公冶', '濮阳', '淳于', '单于', '钟离', '宗政', '仲孙', '赫连', '拓跋'];
  var SPY = { '单': ['shàn', 'shan', 4], '解': ['xiè', 'xie', 4], '曾': ['zēng', 'zeng', 1], '区': ['ōu', 'ou', 1], '仇': ['qiú', 'qiu', 2], '朴': ['piáo', 'piao', 2],
    '查': ['zhā', 'zha', 1], '盖': ['gě', 'ge', 3], '乐': ['yuè', 'yue', 4], '华': ['huà', 'hua', 4], '任': ['rén', 'ren', 2], '覃': ['qín', 'qin', 2], '缪': ['miào', 'miao', 4],
    '召': ['shào', 'shao', 4], '种': ['chóng', 'chong', 2], '员': ['yùn', 'yun', 4], '祭': ['zhài', 'zhai', 4], '宁': ['nìng', 'ning', 4], '尉': ['yù', 'yu', 4],
    '万': ['mò', 'mo', 4], '俟': ['qí', 'qi', 2], '长': ['zhǎng', 'zhang', 3], '澹': ['tán', 'tan', 2], '单于': null, '翟': ['zhái', 'zhai', 2], '秘': ['bì', 'bi', 4],
    '那': ['nā', 'na', 1], '折': ['shé', 'she', 2], '褚': ['chǔ', 'chu', 3], '繁': ['pó', 'po', 2], '隗': ['wěi', 'wei', 3], '燕': ['yān', 'yan', 1], '纪': ['jǐ', 'ji', 3] };
  var BAD = ['shabi', 'baichi', 'siwang', 'feiwu', 'wuchi', 'gouzi', 'zhutou', 'sile', 'wuyong', 'wangba', 'jiba', 'diaosi', 'bendan', 'choudan', 'gundan', 'sima', 'tamade', 'shagua', 'laji', 'beiju', 'yaoming', 'xiasi', 'bisi', 'gousi'];

  // 现代常用词，作名字显得平淡
  var COMMON = ['知道', '如此', '然后', '自然', '适宜', '和平', '明白', '善良', '美丽', '安全', '健康', '平安', '成功', '温柔', '欢喜', '喜欢', '容易', '简单', '真心', '心意', '意思', '思想', '文章', '道理', '光明', '安静', '清楚', '丰富', '永远', '开心', '舒适', '和谐', '协和', '温和', '直道', '正直', '明道', '知行', '通达', '和顺'];
  function n81(n) { return n > 81 ? ((n - 1) % 80) + 1 : n; }
  function info(c, isSur, pos, surStr) {
    var d = C[c];
    if (!d) return null;
    var o = { c: c, py: d[0], plain: d[1], tone: d[2], kx: d[3], wx: d[4], g: d[5] || '', m: d[6] || '', rad: d[7] || '' };
    if (isSur && (surStr.length === 1 || ['万俟', '尉迟', '长孙', '澹台'].indexOf(surStr) >= 0) && SPY[c]) {
      o.py = SPY[c][0]; o.plain = SPY[c][1]; o.tone = SPY[c][2];
    }
    return o;
  }
  function splitName(full) {
    full = (full || '').replace(/\s/g, '');
    if (full.length >= 3 && FU.indexOf(full.slice(0, 2)) >= 0) return [full.slice(0, 2), full.slice(2)];
    return [full.slice(0, 1), full.slice(1)];
  }

  function wuge(sk, gk) {
    var s = sk.reduce(function (a, b) { return a + b; }, 0), g = gk.reduce(function (a, b) { return a + b; }, 0);
    var tian = sk.length === 1 ? sk[0] + 1 : sk[0] + sk[1];
    var ren = sk[sk.length - 1] + gk[0];
    var di = gk.length === 2 ? gk[0] + gk[1] : gk[0] + 1;
    var zong = s + g;
    var wai = sk.length === 1 ? (gk.length === 2 ? gk[1] + 1 : 2) : (gk.length === 2 ? sk[0] + gk[1] : sk[0] + 1);
    function mk(n, label) { var k = n81(n), t = L81[k]; return { label: label, n: n, luck: t[0], name: t[1], txt: LUCK_TXT[t[0]] }; }
    var r = { tian: mk(tian, '天格'), ren: mk(ren, '人格'), di: mk(di, '地格'), wai: mk(wai, '外格'), zong: mk(zong, '总格') };
    var a = WX5[tian % 10], b = WX5[ren % 10], c = WX5[di % 10];
    var bad = KE[a] === b || KE[b] === c || KE[c] === b || KE[b] === a;
    var good = (SHENG[a] === b || a === b || SHENG[b] === a) && (SHENG[b] === c || b === c || SHENG[c] === b);
    r.sancai = { wx: a + b + c, luck: bad ? 0 : (good ? 2 : 1) };
    r.sancai.txt = LUCK_TXT[r.sancai.luck];
    return r;
  }

  function initial(p) { var m = p.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/); return m ? m[1] : ''; }
  function final(p) { return p.slice(initial(p).length); }

  // 评分：返回 {score, wg, notes}
  function evaluate(sur, given, pref) {
    var all = sur.concat(given);
    var wg = wuge(sur.map(function (x) { return x.kx; }), given.map(function (x) { return x.kx; }));
    var raw = 0, notes = [];
    [wg.ren, wg.di, wg.zong].forEach(function (x) { raw += x.luck === 2 ? 10 : x.luck === 1 ? 4 : -14; });
    [wg.tian, wg.wai].forEach(function (x) { raw += x.luck === 2 ? 2 : x.luck === 1 ? 0 : -2; });
    raw += wg.sancai.luck === 2 ? 8 : wg.sancai.luck === 1 ? 0 : -8;
    var tones = all.map(function (x) { return x.tone; });
    var pz = tones.map(function (t) { return t <= 2 ? 0 : 1; });
    if (tones.every(function (t) { return t === tones[0]; })) { raw -= 12; notes.push('声调相同，读来平板'); }
    else if (pz.every(function (t) { return t === pz[0]; })) raw -= 3;
    else raw += 4;
    if (given[given.length - 1].tone <= 2) raw += 3;
    for (var i = 1; i < all.length; i++) {
      var a = all[i - 1], b = all[i];
      if (a.plain === b.plain) { raw -= 14; notes.push('同音相连'); }
      else {
        if (initial(a.plain) && initial(a.plain) === initial(b.plain)) { raw -= 4; notes.push('“' + a.c + b.c + '”声母相同，略拗口'); }
        if (final(a.plain) === final(b.plain)) { raw -= 4; notes.push('“' + a.c + b.c + '”韵母相同'); }
      }
    }
    if (given.length === 2 && given[0].rad && given[0].rad === given[1].rad) { raw -= 6; notes.push('两字偏旁相同'); }
    given.forEach(function (x) { if (x.kx > 24) raw -= 3; });
    var py = all.map(function (x) { return x.plain; }).join('');
    BAD.forEach(function (w) { if (py.indexOf(w) >= 0) { raw -= 40; notes.push('谐音不雅'); } });
    if (pref && pref.length) given.forEach(function (x) { if (pref.indexOf(x.wx) >= 0) raw += 6; });
    var score = Math.max(55, Math.min(99, Math.round(60 + raw * 0.6)));
    return { score: score, raw: raw, wg: wg, notes: notes };
  }

  // 出处格式
  function srcLabel(p) {
    var book = p[0], t = p[1], a = p[2];
    if (book === '诗经') return '《诗经·' + t.replace(/\s+/g, '·') + '》';
    if (book === '楚辞') return '楚辞·' + a + '《' + t.replace(/\s+/g, '·') + '》';
    if (book === '庄子' || book === '四书' || book === '五经') return '《' + t + '》';
    if (book === '古文') return (a || '') + '《' + t + '》 · 古文观止';
    if (book === '乐府') return (t.indexOf('古诗十九首') >= 0 ? '' : '汉乐府') + '《' + t.replace(/\s+/g, '·') + '》';
    return a + '《' + t + '》';
  }

  var BOOKS = { '诗经': '诗经', '楚辞': '楚辞', '乐府': '汉乐府', '八大家': '唐宋八大家', '庄子': '庄子', '四书': '四书', '五经': '五经', '古文': '古文观止' };

  // 生成候选
  function generate(o) {
    var sur = [];
    for (var i = 0; i < o.surname.length; i++) {
      var si = info(o.surname[i], true, i, o.surname);
      if (!si) return { error: '姓氏“' + o.surname[i] + '”不在字库里' };
      sur.push(si);
    }
    var block = o.block || '';
    var allowed = {};
    Object.keys(C).forEach(function (c) {
      var d = C[c];
      if (d.length < 6) return;
      if (block.indexOf(c) >= 0 || o.surname.indexOf(c) >= 0) return;
      if (o.gender === 'm' && d[5] === 'f') return;
      if (o.gender === 'f' && d[5] === 'm') return;
      allowed[c] = 1;
    });
    var fixed = o.fixed && C[o.fixed] ? o.fixed : '';
    var seen = {}, cands = [];
    var sk = sur.map(function (x) { return x.kx; });
    ND.poems.forEach(function (p, pi) {
      if (o.books.indexOf(p[0]) < 0) return;
      var lines = p[3].split('|');
      lines.forEach(function (ln) {
        var pos = [];
        for (var k = 0; k < ln.length; k++) if (allowed[ln[k]] || ln[k] === fixed) pos.push(k);
        if (o.len === 1) {
          pos.forEach(function (k) {
            var c = ln[k];
            if (fixed && c !== fixed) return;
            if (!seen[c]) { seen[c] = 1; cands.push({ g: c, line: ln, pi: pi, d: 1 }); }
          });
        } else {
          for (var x = 0; x < pos.length; x++) for (var y = x + 1; y < pos.length; y++) {
            var c1 = ln[pos[x]], c2 = ln[pos[y]];
            if (c1 === c2) continue;
            if (fixed) { if ((o.fixedPos === 2 ? c2 : c1) !== fixed) continue; }
            else if (!allowed[c1] || !allowed[c2]) continue;
            if ((fixed && c1 !== fixed && !allowed[c1]) || (fixed && c2 !== fixed && !allowed[c2])) continue;
            var nm = c1 + c2;
            if (COMMON.indexOf(nm) >= 0) continue;
            var dd = pos[y] - pos[x];
            if (!seen[nm] || seen[nm].d > dd) { var cc = { g: nm, line: ln, pi: pi, d: dd }; if (!seen[nm]) cands.push(cc); else cands[seen[nm].i] = cc; seen[nm] = { d: dd, i: seen[nm] ? seen[nm].i : cands.length - 1 }; }
          }
        }
      });
    });
    var out = [];
    cands.forEach(function (cd) {
      var given = cd.g.split('').map(function (c) { return info(c); });
      var gk = given.map(function (x) { return x.kx; });
      if (o.strict) {
        var w = wuge(sk, gk);
        if (w.ren.luck === 0 || w.di.luck === 0 || w.zong.luck === 0) return;
      }
      var ev = evaluate(sur, given, o.pref);
      var bonus = (cd.d === 1 ? 8 : cd.d === 2 ? 3 : -4) + ({ '诗经': 5, '楚辞': 4, '乐府': 3, '庄子': 3, '四书': 3, '五经': 3, '古文': 3 }[ND.poems[cd.pi][0]] || 0);
      given.forEach(function (x) { if (o.gender && o.gender !== 'n' && x.g === o.gender) bonus += 3; });
      ev.raw += bonus; ev.score = Math.max(55, Math.min(99, Math.round(60 + ev.raw * 0.6)));
      if (ev.raw < 0) return;
      out.push({ sur: sur, given: given, ev: ev, line: cd.line, pi: cd.pi, rnd: ev.raw + Math.random() * 14 });
    });
    out.sort(function (a, b) { return b.rnd - a.rnd; });
    return { list: out, total: cands.length };
  }

  // 取一批：同一个字在一批里最多出现两次
  function batch(list, start, n) {
    var used = {}, res = [], i = start;
    for (; i < list.length && res.length < n; i++) {
      var g = list[i].given, ok = true;
      g.forEach(function (x) { if ((used[x.c] || 0) >= 2) ok = false; });
      if (!ok) continue;
      g.forEach(function (x) { used[x.c] = (used[x.c] || 0) + 1; });
      res.push(list[i]);
    }
    return { items: res, next: i };
  }

  // 测名：分析一个完整名字
  function analyze(full) {
    var sp = splitName(full);
    if (!sp[0] || !sp[1]) return { error: '请输入完整姓名（姓 + 名）' };
    if (sp[1].length > 2) return { error: '名字最多两个字' };
    var sur = [], given = [];
    for (var i = 0; i < sp[0].length; i++) { var a = info(sp[0][i], true, i, sp[0]); if (!a) return { error: '“' + sp[0][i] + '”不在字库里' }; sur.push(a); }
    for (var j = 0; j < sp[1].length; j++) { var b = info(sp[1][j]); if (!b) return { error: '“' + sp[1][j] + '”不在字库里' }; given.push(b); }
    var ev = evaluate(sur, given);
    // 找出处
    var hits = [], g = sp[1];
    for (var k = 0; k < ND.poems.length && hits.length < 6; k++) {
      var ls = ND.poems[k][3].split('|');
      for (var m = 0; m < ls.length; m++) {
        var ln = ls[m];
        if (g.split('').every(function (c) { return ln.indexOf(c) >= 0; }) && !hits.some(function (h) { return h.line === ln; })) { hits.push({ line: ln, pi: k }); break; }
      }
    }
    return { sur: sur, given: given, ev: ev, hits: hits };
  }

  window.NE = { generate: generate, batch: batch, analyze: analyze, evaluate: evaluate, wuge: wuge, info: info, srcLabel: srcLabel, splitName: splitName, FU: FU, BOOKS: BOOKS };
})();
