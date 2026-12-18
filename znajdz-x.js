'use strict';

// yx + z ≡ q (mod n). All solutions in [0, n) are first + k * step, 0 <= k < count.
function solveCongruence(y, z, q, n) {
    if (n <= 0n) throw new RangeError('The modulus must be positive.');

    // Extended Euclid keeps coefficient * y ≡ gcd (mod n).
    let gcd = n;
    let remainder = ((y % n) + n) % n;
    let coefficient = 0n;
    let nextCoefficient = 1n;
    while (remainder !== 0n) {
        const quotient = gcd / remainder;
        [gcd, remainder] = [remainder, gcd % remainder];
        [coefficient, nextCoefficient] = [nextCoefficient, coefficient - quotient * nextCoefficient];
    }

    const delta = q - z;
    if (delta % gcd !== 0n) return null;

    const step = n / gcd;
    const residue = (coefficient * (delta / gcd)) % step;
    return { first: residue < 0n ? residue + step : residue, step, count: gcd };
}

function formatSolutions(solution) {
    if (solution === null) return '∅';
    const { first, step, count } = solution;
    // Keep the result bounded even if every residue is a solution.
    if (count > 12n) {
        if (step === 1n) return `0,1,…,${count - 1n}`;
        return `${first}+${step}k, k=0,…,${count - 1n}`;
    }
    return Array.from({ length: Number(count) }, (_, k) => first + BigInt(k) * step).join(',');
}

if (typeof module !== 'undefined') {
    module.exports = { solveCongruence, formatSolutions };
} else {
    $(function(){
        const values = [];
        $('.enter').on('click', function(){
            colorizeSD('bg-info');
            if (values.length < 4) {
                // readSD() uses parseInt, which rounds integers above 2^53.
                const digits = input.text().trim();
                if (!/^\d+$/.test(digits)) return;
                const value = BigInt(digits);
                if (values.length === 3 && value === 0n) {
                    input.text('Studulator: n > 0');
                    return;
                }
                values.push(value);
                clearSD();
            } else {
                const result = solveCongruence(...values);
                clearSD();
                writeSD(formatSolutions(result));
                values.length = 0;
                colorizeSD('bg-success');
            }
        });
    });
}
