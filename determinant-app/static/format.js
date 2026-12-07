/* Number helpers shared by script.js and solution.js. Server values arrive as exact "p/q" strings and are handled
   with BigInt so nothing is rounded before display. Exposes one global, Fmt. */
var Fmt = (function () {
  'use strict';

  var MINUS = '−';

  function big(x) { return x.toLocaleString('en-US'); }

  // Euclid's algorithm on BigInt; the sign of the inputs is ignored.
  function gcd(a, b) {
    if (a < 0n) a = -a;
    if (b < 0n) b = -b;
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }

  // Parses a server "p/q" (or plain integer) string into BigInts.
  function parseRat(s) {
    var i = s.indexOf('/');
    return i < 0 ? { n: BigInt(s), d: 1n } : { n: BigInt(s.slice(0, i)), d: BigInt(s.slice(i + 1)) };
  }

  // Formats num/den in 'frac' or 'dec' mode; integers always print as integers. Decimals are rounded half up to
  // 8 places using only BigInt: q = floor((2 * a * 10^8 + d) / (2 * d)) with a >= 0, the sign applied afterwards.
  // The result is prefixed with the approximation sign unless a * 10^8 divides evenly by d, and a nonzero value
  // that rounds to zero prints as "≈ 0". Trailing zeros of the fraction part are dropped. MINUS is the typographic
  // minus, used for display only and never sent to the server.
  function fmtRat(num, den, mode) {
    var neg = num < 0n;
    var a = neg ? -num : num;
    var d = den;
    var g = gcd(a, d);
    if (g > 1n) { a /= g; d /= g; }
    var sign = neg && a !== 0n ? MINUS : '';
    if (d === 1n) return sign + big(a);
    if (mode === 'frac') return sign + big(a) + '/' + big(d);
    var scale = 100000000n;
    var q = (a * scale * 2n + d) / (d * 2n);
    if (q === 0n) return '≈ 0';
    var exact = (a * scale) % d === 0n;
    var frac = (q % scale).toString().padStart(8, '0').replace(/0+$/, '');
    return (exact ? '' : '≈ ') + sign + big(q / scale) + (frac ? '.' + frac : '');
  }

  // Escapes text for HTML, including quotes because it is also used inside attributes.
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  return { MINUS: MINUS, big: big, gcd: gcd, parseRat: parseRat, fmtRat: fmtRat, esc: esc };
})();
