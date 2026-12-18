const assert = require('node:assert/strict');
const { before, after, beforeEach, test } = require('node:test');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const url = pathToFileURL(resolve(__dirname, '../index.html')).href;
let browser, page;

before(async () => {
    browser = await chromium.launch({ channel: 'chrome' });
    page = await browser.newPage();
    page.setDefaultTimeout(5000);
});

beforeEach(async () => {
    await page.goto(url);
    // Wait for the application's own jQuery ready handlers to bind the buttons.
    await page.evaluate(() => new Promise(resolve => $(function () { resolve(); })));
});

after(async () => {
    await browser?.close();
});

const display = () => page.locator('.input').innerText();
const enter = () => page.locator('.enter').click();

async function typeNumber(value) {
    for (const digit of String(value)) {
        await page.getByText(digit, { exact: true }).and(page.locator('.calc-btn')).click();
    }
}

test('loads jQuery Slim and the Bootstrap grid from the pinned CDN assets', async () => {
    const version = await page.evaluate(() => $.fn.jquery);
    assert.match(version, /^4\.1\.0\+slim/);
    const layout = await page.locator('#studulator').evaluate(row => getComputedStyle(row).display);
    assert.equal(layout, 'flex');
    assert.match(await display(), /Studulator/);
});

test('the first digit replaces the prompt and del removes a single digit', async () => {
    await typeNumber(120);
    assert.equal(await display(), '120');
    await page.locator('.del').click();
    assert.equal(await display(), '12');
});

for (const [description, values, expected] of [
    ['one solution', [3, 2, 4, 7], '3'],
    ['negative q - z', [3, 5, 1, 7], '1'],
    ['q - z greater than n', [2, 1, 15, 11], '7'],
    ['legacy behavior: the last match is displayed', [4, 1, 9, 12], '11'],
]) {
    test(description, async () => {
        for (const value of values) {
            await typeNumber(value);
            await enter();
            assert.equal(await display(), '');
        }
        await enter();
        assert.equal(await display(), expected);
        assert.equal(await page.locator('.input.bg-success').count(), 1);
    });
}
