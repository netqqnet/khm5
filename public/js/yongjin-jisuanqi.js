// 佣金计算器逻辑（小满 /tools/yongjin-jisuanqi/）
// 口径与站内费用科普页一致，费率出处：
//   经手费 万 0.341、证管费 万 0.2（股票，沪深交易所收费标准）；
//   ETF 经手费 万 0.4、无证管费、无过户费、无印花税（沪深交易所收费标准/基金交易规则）；
//   过户费 万 0.1 双边（仅股票，中国结算 2022 年收费调整通知）；
//   印花税 万 5 卖出单边（仅股票，财政部、税务总局公告 2023 年第 39 号）；
//   每笔佣金不足 5 元按 5 元收取（证监发〔2002〕21 号，免五开时不执行）。
//
// 关键口径（2026-12-06 审稿核验修正）：净佣口径下另加的「规费」按品种取——
//   股票 = 经手费＋证管费 = 万 0.541；ETF 只有经手费 = 万 0.4（没有证管费）。
(function (global) {
  'use strict';

  var PINZHONG = {
    stock: { guifei: 0.541, guohu: 0.1, yinhua: 5 },
    etf: { guifei: 0.4, guohu: 0, yinhua: 0 }
  };

  // input: { buy, sell, rateWan, koujing: 'quan'|'jing', mianwu: boolean, pinzhong: 'stock'|'etf' }
  // 金额单位：元；rateWan 单位：万分之（如万 2.5 传 2.5）。
  function computeFees(input) {
    var p = PINZHONG[input.pinzhong];
    var rate = input.rateWan / 10000;

    function side(amount, isSell) {
      var raw = amount * rate;
      var yongjin = raw;
      var bound = false;
      if (!input.mianwu && raw < 5) {
        yongjin = 5;
        bound = true;
      }
      var guifei = input.koujing === 'jing' ? amount * p.guifei / 10000 : 0;
      var guohu = amount * p.guohu / 10000;
      var yinhua = isSell ? amount * p.yinhua / 10000 : 0;
      return {
        amount: amount,
        yongjinRaw: raw,
        yongjin: yongjin,
        bound: bound,
        guifei: guifei,
        guohu: guohu,
        yinhua: yinhua,
        total: yongjin + guifei + guohu + yinhua
      };
    }

    var buy = side(input.buy, false);
    var sell = side(input.sell, true);
    var total = buy.total + sell.total;

    // 最低 5 元临界提示：被下限绑定的每一侧各一条。
    var notes = [];
    [buy, sell].forEach(function (s, i) {
      if (s.bound && s.amount > 0) {
        notes.push({
          side: i === 0 ? '买入' : '卖出',
          actualWan: 5 / s.amount * 10000,
          critical: 5 / rate
        });
      }
    });

    return {
      buy: buy,
      sell: sell,
      total: total,
      breakevenPct: input.buy > 0 ? total / input.buy * 100 : 0,
      notes: notes
    };
  }

  global.Khm5Calc = { computeFees: computeFees, PINZHONG: PINZHONG };

  // ---- 页面接线（仅浏览器环境执行） ----
  if (typeof document === 'undefined') return;

  function $(id) { return document.getElementById(id); }
  function fmt(n) {
    return (Math.round(n * 100) / 100).toFixed(2);
  }
  function fmtPct(n) {
    return String(parseFloat(n.toFixed(4)));
  }

  function readInput() {
    return {
      buy: parseFloat($('buyAmt').value) || 0,
      sell: parseFloat($('sellAmt').value) || 0,
      rateWan: parseFloat($('rateWan').value) || 0,
      koujing: $('koujing').value,
      pinzhong: $('pinzhong').value,
      mianwu: $('mianwu').checked
    };
  }

  function render() {
    var input = readInput();
    var r = computeFees(input);
    var isQuan = input.koujing === 'quan';
    var isStock = input.pinzhong === 'stock';

    $('buyYongjin').textContent = fmt(r.buy.yongjin);
    $('sellYongjin').textContent = fmt(r.sell.yongjin);
    $('buyGuifei').textContent = isQuan ? '含在佣金内' : fmt(r.buy.guifei);
    $('sellGuifei').textContent = isQuan ? '含在佣金内' : fmt(r.sell.guifei);
    $('buyGuohu').textContent = isStock ? fmt(r.buy.guohu) : '免';
    $('sellGuohu').textContent = isStock ? fmt(r.sell.guohu) : '免';
    $('sellYinhua').textContent = isStock ? fmt(r.sell.yinhua) : '免';
    $('buyTotal').textContent = fmt(r.buy.total);
    $('sellTotal').textContent = fmt(r.sell.total);
    $('grandTotal').textContent = fmt(r.total);
    $('breakeven').textContent = fmtPct(r.breakevenPct);

    var box = $('boundNotes');
    if (r.notes.length) {
      box.style.display = '';
      box.innerHTML = r.notes.map(function (n) {
        return n.side + '这笔佣金被最低 5 元绑定，实际费率约万 ' + fmt(n.actualWan) +
          '；单笔做到 ' + fmt(n.critical) + ' 元以上才不受这条线影响。';
      }).join('<br>');
    } else {
      box.style.display = 'none';
      box.innerHTML = '';
    }
  }

  function loadCase(which) {
    if (which === 'stock') {
      $('buyAmt').value = 100000;
      $('sellAmt').value = 100000;
      $('rateWan').value = 2.5;
      $('koujing').value = 'quan';
      $('pinzhong').value = 'stock';
      $('mianwu').checked = false;
    } else if (which === 'etf') {
      $('buyAmt').value = 100000;
      $('sellAmt').value = 100000;
      $('rateWan').value = 2.5;
      $('koujing').value = 'jing';
      $('pinzhong').value = 'etf';
      $('mianwu').checked = false;
    }
    render();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('buyAmt')) return;
    ['buyAmt', 'sellAmt', 'rateWan', 'koujing', 'pinzhong', 'mianwu'].forEach(function (id) {
      $(id).addEventListener('input', render);
      $(id).addEventListener('change', render);
    });
    $('caseStock').addEventListener('click', function () { loadCase('stock'); });
    $('caseEtf').addEventListener('click', function () { loadCase('etf'); });
    render();
  });
})(typeof window !== 'undefined' ? window : globalThis);
