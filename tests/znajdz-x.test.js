'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { solveCongruence, formatSolutions } = require('../znajdz-x.js');

test('includes zero when q and z differ by a multiple of n', () => {
    assert.equal(formatSolutions(solveCongruence(3n, 2n, 37n, 7n)), '0');
});

test('normalizes negative differences greater than the modulus in magnitude', () => {
    assert.equal(formatSolutions(solveCongruence(3n, 52n, 2n, 7n)), '2');
});

test('returns every solution in ascending order', () => {
    assert.equal(formatSolutions(solveCongruence(4n, 1n, 9n, 12n)), '2,5,8,11');
});

test('returns an empty set when gcd(y, n) does not divide q - z', () => {
    assert.equal(solveCongruence(4n, 1n, 8n, 12n), null);
    assert.equal(formatSolutions(null), '∅');
});

test('y = 0 gives either every residue or none', () => {
    assert.equal(formatSolutions(solveCongruence(0n, 5n, 0n, 5n)), '0,1,2,3,4');
    assert.equal(solveCongruence(0n, 5n, 4n, 5n), null);
});

test('modulo 1 has only the residue zero', () => {
    assert.equal(formatSolutions(solveCongruence(7n, 3n, 4n, 1n)), '0');
});

test('rejects nonpositive moduli', () => {
    assert.throws(() => solveCongruence(1n, 2n, 3n, 0n), RangeError);
    assert.throws(() => solveCongruence(1n, 2n, 3n, -1n), RangeError);
});

test('keeps large inputs exact and large solution sets compact', () => {
    const d = 10n ** 80n;
    assert.equal(solveCongruence(2n, 0n, 1n, d + 1n).first, d / 2n + 1n);
    assert.equal(formatSolutions(solveCongruence(0n, 0n, 0n, d)), `0,1,…,${d - 1n}`);
    assert.equal(formatSolutions(solveCongruence(4n * d, 0n, 8n * d, 6n * d)),
        `2+3k, k=0,…,${2n * d - 1n}`);
});

test('agrees with exhaustive search for small moduli', () => {
    for (let n = 1n; n <= 12n; n++) {
        for (let y = -14n; y <= 14n; y++) {
            for (let delta = -25n; delta <= 25n; delta++) {
                const expected = [];
                for (let x = 0n; x < n; x++) {
                    if ((y * x - delta) % n === 0n) expected.push(x);
                }
                const actual = formatSolutions(solveCongruence(y, 0n, delta, n));
                assert.equal(actual, expected.join(',') || '∅', `y=${y}, q−z=${delta}, n=${n}`);
            }
        }
    }
});
