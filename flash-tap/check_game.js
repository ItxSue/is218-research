// Exercise the real inline game script with a deterministic timer and clock.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname + '/templates/game.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const elements = {};
let focused;
for (const id of ['round', 'status', 'milliseconds', 'save', 'replay', 'history']) {
    const listeners = {};
    const classes = new Set();
    elements[id] = {
        textContent: '', hidden: true,
        classList: { add(name) { classes.add(name); }, remove(name) { classes.delete(name); }, contains(name) { return classes.has(name); } },
        focus() { focused = id; },
        addEventListener(type, callback) { listeners[type] = callback; },
        click() { listeners.click(); },
        key(key, repeat = false) { listeners.keydown({ key, repeat, preventDefault() {} }); },
    };
}
let callback, now = 100, cancelled = false;
vm.runInNewContext(script, {
    document: { getElementById(id) { return elements[id]; } },
    performance: { now() { return now; } },
    setTimeout(fn) { callback = fn; return 1; },
    clearTimeout() { cancelled = true; }, Math,
});
assert.equal(focused, 'round');
elements.round.key('Enter');
assert.equal(elements.round.textContent, 'Wait…');
elements.round.key('Enter', true);
assert.equal(elements.round.textContent, 'Wait…');
elements.round.key('Enter');
assert.equal(cancelled, true);
assert.match(elements.status.textContent, /Too soon/);
elements.round.key(' ');
callback();
assert.equal(elements.round.textContent, 'TAP NOW');
assert.match(elements.status.textContent, /TAP NOW/);
now = 345;
elements.round.key(' ');
assert.equal(elements.milliseconds.value, 245);
assert.equal(elements.save.hidden, false);
assert.equal(elements.replay.hidden, false);
elements.replay.click();
assert.equal(elements.round.textContent, 'Start round');
assert.equal(elements.milliseconds.value, '');
assert.equal(elements.save.hidden, true);
assert.equal(elements.replay.hidden, true);
assert.equal(elements.round.classList.contains('ready'), false);
assert.equal(focused, 'round');
elements.round.key('Enter');
callback();
now = 645;
elements.round.key('Enter');
assert.equal(elements.milliseconds.value, 300);
assert.equal(elements.save.hidden, false);
console.log('PASS — Enter/Space, held-key protection, false start, announced cue, timing, discard/reset and second round');
