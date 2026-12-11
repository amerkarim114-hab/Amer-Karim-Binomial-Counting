import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const B = require("../lib.js");

test("factorial: exact for small n, refuses what it cannot show", () => {
  assert.equal(B.factorial(0), 1n);
  assert.equal(B.factorial(1), 1n);
  assert.equal(B.factorial(5), 120n);
  assert.equal(B.factorial(10), 3628800n);
  assert.equal(B.factorial(20), 2432902008176640000n);
  assert.equal(B.factorial(500) > 0n, true);
  assert.equal(B.factorial(501), null);
  assert.equal(B.factorial(-1), null);
  assert.equal(B.factorial(2.5), null);
});

test("nCr: known values", () => {
  assert.equal(B.nCr(52, 5), 2598960n);
  assert.equal(B.nCr(10, 3), 120n);
  assert.equal(B.nCr(5, 0), 1n);
  assert.equal(B.nCr(5, 5), 1n);
  assert.equal(B.nCr(6, 2), 15n);
  assert.equal(B.nCr(1000, 0), 1n);
  assert.equal(B.nCr(3, 5), 0n, "r greater than n is zero ways");
});

test("nCr: refuses invalid input instead of guessing", () => {
  assert.equal(B.nCr(1001, 2), null);
  assert.equal(B.nCr(-1, 2), null);
  assert.equal(B.nCr(10, -1), null);
  assert.equal(B.nCr(10.5, 2), null);
  assert.equal(B.nCr(10, 2.5), null);
});

test("nCr: symmetry and Pascal identity hold over a whole range", () => {
  for (let n = 0; n <= 40; n += 1) {
    for (let r = 0; r <= n; r += 1) {
      assert.equal(B.nCr(n, r), B.nCr(n, n - r), `symmetry at ${n},${r}`);
      if (n > 0 && r < n) {
        assert.equal(B.nCr(n, r + 1), B.nCr(n - 1, r) + B.nCr(n - 1, r + 1), `Pascal at ${n},${r}`);
      }
    }
  }
});

test("nPr: known values and the nPr = nCr * r! relation", () => {
  assert.equal(B.nPr(10, 3), 720n);
  assert.equal(B.nPr(5, 2), 20n);
  assert.equal(B.nPr(0, 0), 1n);
  assert.equal(B.nPr(4, 4), 24n);
  assert.equal(B.nPr(3, 5), 0n);
  for (let n = 0; n <= 20; n += 1) {
    for (let r = 0; r <= n; r += 1) {
      assert.equal(B.nPr(n, r), B.nCr(n, r) * B.factorial(r), `nPr relation at ${n},${r}`);
    }
  }
  assert.equal(B.nPr(1001, 2), null);
  assert.equal(B.nPr(2.5, 1), null);
});

test("group: thousands separators, including negatives", () => {
  assert.equal(B.group(2598960n), "2,598,960");
  assert.equal(B.group(0n), "0");
  assert.equal(B.group(999n), "999");
  assert.equal(B.group(1000n), "1,000");
  assert.equal(B.group(-1234567n), "-1,234,567");
});

test("term: (2x - 3)^3 term by term", () => {
  const expected = [
    { coefficient: "8", power: 3 },
    { coefficient: "-36", power: 2 },
    { coefficient: "54", power: 1 },
    { coefficient: "-27", power: 0 },
  ];
  expected.forEach((want, k) => {
    const got = B.term(2, -3, 3, k);
    assert.equal(got.ok, true);
    assert.equal(got.coefficient, want.coefficient, `coefficient of term ${k + 1}`);
    assert.equal(got.power, want.power, `power of term ${k + 1}`);
  });
});

test("term: rejects out-of-range input with a reason", () => {
  assert.equal(B.term(2, 3, 201, 0).ok, false);
  assert.equal(B.term(2, 3, 3, 4).ok, false);
  assert.equal(B.term(2, 3, 3, -1).ok, false);
  assert.equal(B.term(NaN, 3, 3, 0).ok, false);
});

test("expand: term count, and the coefficients sum to (a + b)^n", () => {
  for (const [a, b, n] of [[2, -3, 3], [1, 1, 5], [3, 2, 4], [-1, 2, 6], [1, -1, 7]]) {
    const e = B.expand(a, b, n);
    assert.equal(e.ok, true);
    assert.equal(e.terms.length, n + 1, `term count for n=${n}`);
    assert.equal(e.sumOfCoefficients, Math.pow(a + b, n), `sum of coefficients for (${a}x + ${b})^${n}`);
  }
  assert.equal(B.expand(2, 3, 41).ok, false);
  assert.equal(B.expand(2, 3, -1).ok, false);
});

test("expand: evaluating the expansion at x = 1 gives (a + b)^n", () => {
  for (const [a, b, n] of [[2, -3, 3], [5, 1, 4], [1, -2, 9], [7, 3, 5]]) {
    const e = B.expand(a, b, n);
    const atOne = e.terms.reduce((sum, t) => sum + Number(t.coefficient), 0);
    assert.equal(atOne, Math.pow(a + b, n), `(${a}x + ${b})^${n} at x = 1`);
  }
});

test("toText: readable expansion with the right signs", () => {
  assert.equal(B.toText(B.expand(2, -3, 3).terms), "8x^3 − 36x^2 + 54x − 27");
  assert.equal(B.toText(B.expand(1, 1, 2).terms), "x^2 + 2x + 1");
  assert.equal(B.toText(B.expand(1, -1, 2).terms), "x^2 − 2x + 1");
  assert.equal(B.toText(B.expand(1, 0, 1).terms), "x");
});

test("middle: one term for even n, two for odd n", () => {
  assert.deepEqual(B.middle(4), [2]);
  assert.deepEqual(B.middle(0), [0]);
  assert.deepEqual(B.middle(5), [2, 3]);
  assert.deepEqual(B.middle(9), [4, 5]);
});
