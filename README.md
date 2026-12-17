<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim - Binomial Expansion and Counting

The Thanawiya binomial theorem as a working page: exact nCr, nPr and factorials with big integers,
the full expansion of (ax + b)^n, and any single term of it. Everything the page shows comes from
`lib.js`, the same file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Binomial-Counting/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Binomial-Counting

## Use

Open the page and use one of the three calculators:

1. **Choose and arrange** - enter n and r for nCr, nPr and n!.
2. **Expand (ax + b)^n** - enter a, b and n for the whole expansion, the number of terms, the sum of
   the coefficients and the middle term(s).
3. **One term** - enter a, b, n and a term number counted from 1 to get just that term.

Or call the library directly:

```js
const B = require("./lib.js");
B.nCr(52, 5);        // 2598960n
B.nPr(10, 3);        // 720n
B.factorial(5);      // 120n
B.group(B.nCr(52, 5));            // "2,598,960"
B.toText(B.expand(2, -3, 3).terms); // "8x^3 − 36x^2 + 54x − 27"
```

## What it guarantees, and what the tests assert

- **Exact whole numbers.** nCr, nPr and factorials use BigInt, so 52C5 is 2,598,960 exactly, not a
  float that rounds at the top end.
- **(2x − 3)^3 expands to 8x^3 − 36x^2 + 54x − 27**, asserted term by term (coefficient and power).
- **The coefficients always sum to (a + b)^n**, asserted for (2x − 3)^3, (x + 1)^5, (3x + 2)^4,
  (−x + 2)^6 and (x − 1)^7. Evaluating the expansion at x = 1 is checked against `Math.pow` too.
- **nCr is symmetric and obeys Pascal's identity** across every pair up to n = 40, and
  **nPr = nCr x r!** across every pair up to n = 20.
- **Refusals are explicit.** n above 1000, r above n (zero ways), negative or fractional input, a
  factorial above 500, an expansion above n = 40, a term outside 0..n: each returns `null` or
  `{ok:false, reason}`, and the page shows the reason instead of a wrong number.
- **Middle terms**: one for even n, two for odd n.

## Tests

```bash
npm test          # node --test, 12 groups
```

CI runs `node --check lib.js`, the suite on Node 18, 20 and 22, and checks that the page still loads
`lib.js` and still carries its three calculators, so the page and the library cannot drift apart
without a red run.

## Layout

```
index.html   the page: three calculators, all maths delegated to lib.js
lib.js       the library: factorial, nCr, nPr, group, term, expand, toText, middle (UMD, works in
             the browser and under require in Node)
test/        node:test suite against lib.js
```

## Limits

- An expansion is capped at n = 40 and a factorial at n = 500 because the page prints them in full.
- `term` and `expand` go through Number when a or b is not an integer, so fractional bases print to
  9 decimal places rather than exactly.
- The page has no worked-steps view; it shows results, not the long division of the expansion.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
