(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.BinomLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function wholeNum(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= 0; }
  function factorial(n) {
    if (!wholeNum(n) || n > 500) return null;
    var r = 1n; for (var i = 2n; i <= BigInt(n); i++) r *= i;
    return r;
  }
  function nCr(n, r) {
    if (!wholeNum(n) || !wholeNum(r) || n > 1000) return null;
    if (r > n) return 0n;
    r = Math.min(r, n - r);
    var res = 1n;
    for (var i = 1; i <= r; i++) res = res * BigInt(n - r + i) / BigInt(i);
    return res;
  }
  function nPr(n, r) {
    if (!wholeNum(n) || !wholeNum(r) || n > 1000) return null;
    if (r > n) return 0n;
    var res = 1n; for (var i = 0; i < r; i++) res *= BigInt(n - i);
    return res;
  }
  function group(big) {
    var s = big.toString(), neg = s[0] === '-'; if (neg) s = s.slice(1);
    return (neg ? '-' : '') + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function useBig(a, b) { return Number.isInteger(a) && Number.isInteger(b); }
  function powBig(base, e) { return BigInt(base) ** BigInt(e); }
  // term k (0-based) of (a x + b)^n : coefficient of x^(n-k)
  function term(a, b, n, k) {
    if (!wholeNum(n) || n > 200) return { ok: false, reason: 'n must be a whole number from 0 to 200.' };
    if (!wholeNum(k) || k > n) return { ok: false, reason: 'k must be a whole number from 0 to n.' };
    if (typeof a !== 'number' || typeof b !== 'number' || !isFinite(a) || !isFinite(b)) return { ok: false, reason: 'a and b must be numbers.' };
    var c = nCr(n, k), power = n - k, text, num;
    if (useBig(a, b)) {
      var v = c * powBig(a, n - k) * powBig(b, k);
      num = Number(v); text = v.toString();
    } else {
      num = Number(c) * Math.pow(a, n - k) * Math.pow(b, k);
      text = String(Math.round(num * 1e9) / 1e9);
    }
    return { ok: true, k: k, coefficient: text, value: num, power: power, nCr: c.toString() };
  }
  function expand(a, b, n) {
    if (!wholeNum(n) || n > 40) return { ok: false, reason: 'n must be a whole number from 0 to 40 for a full expansion.' };
    var terms = [];
    for (var k = 0; k <= n; k++) { var t = term(a, b, n, k); if (!t.ok) return t; terms.push(t); }
    return { ok: true, terms: terms, sumOfCoefficients: terms.reduce(function (s, t) { return s + t.value; }, 0) };
  }
  // text like 8x^3 - 12x^2 ...
  function toText(terms, v) {
    v = v || 'x'; var out = '';
    terms.forEach(function (t) {
      if (t.value === 0) return;
      var neg = t.value < 0, abs = t.coefficient.replace('-', '');
      var body = (abs === '1' && t.power > 0 ? '' : abs) + (t.power > 0 ? v + (t.power > 1 ? '^' + t.power : '') : '');
      out += out === '' ? (neg ? '−' : '') + body : (neg ? ' − ' : ' + ') + body;
    });
    return out || '0';
  }
  function middle(n) { return n % 2 === 0 ? [n / 2] : [(n - 1) / 2, (n + 1) / 2]; }
  return { factorial: factorial, nCr: nCr, nPr: nPr, group: group, term: term, expand: expand, toText: toText, middle: middle };
});
