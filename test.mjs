// python3 build.py && node test.mjs [env example files...]  Prints counts only, never values.
import assert from "node:assert";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("./dist/index.html", import.meta.url), "utf8");
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const { parse, render, autofill, newRow, insertAt, urlHasPassword, MAKE, WORDS, reread } = new Function(core + ";return {parse,render,autofill,newRow,insertAt,urlHasPassword,MAKE,WORDS,reread}")();
const fill = (t) => { const d = parse(t); for (const l of d.lines) { autofill(l); if (l.type) l.val = "NEW"; } return render(d); };
const edit = (t, f) => { const d = parse(t); f(d.lines, d); return render(d); };
const add = (t, name, val) => edit(t, (l, d) => l.splice(insertAt(d), 0, { ...newRow(), name, val }));

for (const [i, o] of [
  ["JWT_SECRET=", "JWT_SECRET=NEW"],
  ["export JWT_SECRET=change-me  # note\r\n", "export JWT_SECRET=NEW  # note\r\n"],
  ["REDIS_PASSWORD=\"change-me\" # x", "REDIS_PASSWORD=\"NEW\" # x"],
  ["JWT_SECRET= # note", "JWT_SECRET=NEW # note"],
  ["JWT_SECRET=#note", "JWT_SECRET=NEW #note"],
  ["JWT_SECRET = <secret>", "JWT_SECRET = NEW"],
  ["DB_PASSWORD=ChangeMe_pg1", "DB_PASSWORD=NEW"],
]) assert.equal(fill(i), o);
for (const same of ["JWT_SECRET=real", "JWT_SECRET=${OTHER}", "JWT_SECRET_FILE=", "# JWT_SECRET=", "LINE_CHANNEL_SECRET=", "VITE_LOGIN_PASSWORD=",
  "A_SECRET=string:change-me-x", "X=\"a\nJWT_SECRET=\nb\"\n", "PORT=3000\r\n\r\n", "A=1\r\nB=2\n", "X=\"never closed\nY=1", "A=\"x \\\" y\" # c", ""]) assert.equal(fill(same), same);

const v = (val) => edit("A=1 # c", (l) => (l[0].val = val));
assert.equal(v("two words"), 'A="two words" # c');
assert.equal(v("a#b"), 'A="a#b" # c');
assert.equal(v('say "hi"'), "A='say \"hi\"' # c");
assert.equal(v("${OTHER}/x"), "A=${OTHER}/x # c");
assert.equal(v(""), "A= # c");
assert.equal(edit("A='x'", (l) => (l[0].val = "it's")), 'A="it\'s"');
assert.equal(edit("export A=1\nB=2", (l) => (l[0].name = "Z")), "export Z=1\nB=2");
assert.equal(edit("A=1\nB=2\n", (l) => l.splice(0, 1)), "B=2\n");
assert.equal(add("A=1", "B", "2"), "A=1\nB=2");
assert.equal(add("A=1\n", "B", "2"), "A=1\nB=2\n");
assert.equal(add("A=1\r\n", "B", "2"), "A=1\r\nB=2\r\n");
assert.equal(add("", "B", "2"), "B=2\n");
assert.equal(add("A=1\n", "", "2"), "A=1\n");
assert.ok(urlHasPassword(parse("A=mongodb://u:p@h/x").lines[0]) && !urlHasPassword(parse("A=mongodb://u:${P}@h").lines[0]));

// Edits in the text view
const known = new Map([["GEN1", "db"]]), types = (d) => d.lines.map((l) => l.type ?? null);
assert.deepEqual(types(reread("DB_PASSWORD=GEN1\nX=1", "\n", known)), ["db", null]);
assert.deepEqual(types(reread("RENAMED='GEN1' # c", "\n", known)), ["db"]);
reread('A="\nDB_PASSWORD=GEN1\nB="', "\n", known); // a quote is open for a moment
assert.deepEqual(types(reread('A=""\nDB_PASSWORD=GEN1', "\n", known)), [null, "db"]);
assert.equal(render(reread("DB_PASSWORD=\nJWT_SECRET=change-me", "\n", known)), "DB_PASSWORD=\nJWT_SECRET=change-me");
assert.equal(render(reread("A=1\nB=2\n", "\r\n", known)), "A=1\r\nB=2\r\n");

assert.equal(WORDS.length, 7776);
assert.equal(Buffer.from(MAKE.b64url(), "base64url").length, 32);
assert.match(MAKE.hex(), /^[0-9a-f]{64}$/);
assert.match(MAKE.db(), /^[A-Za-z0-9]{32}$/);
assert.match(MAKE.uuid4(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
assert.match(MAKE.uuid7(), /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab]/);

const files = process.argv.slice(2);
let filled = 0;
for (const f of files) {
  const t = readFileSync(f, "utf8");
  assert.ok(render(parse(t)) === t, "round trip failed: " + f);
  if (!/(^|[^\r])\n/.test(t) || !/\r/.test(t)) assert.ok(render(reread(t.replace(/\r\n/g, "\n"), parse(t).eol, known)) === t, "text edit changed: " + f);
  const d = parse(t); d.lines.forEach(autofill); filled += d.lines.filter((l) => l.type).length;
}
console.log(`ok, ${files.length} files unchanged after a round trip, ${filled} values filled`);
