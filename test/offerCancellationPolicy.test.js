import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const lang of ["ru", "en", "uz"]) {
  test(`offer cancellation refund content is complete in ${lang}`, () => {
    const locale = JSON.parse(readFileSync(new URL(`../src/locales/${lang}/translation.json`, import.meta.url), "utf8"));
    assert.ok(locale.section3_title.startsWith("3. "));
    const paragraphs = locale.section3_text.split("\\n\\n");
    assert.equal(paragraphs.length, 3);
    assert.match(paragraphs[0], /30\s*%|30\s*foizi/);
    assert.match(paragraphs[1], /70\s*%|70\s*foizi/);
    assert.ok(paragraphs[2].length > 100);
    assert.doesNotMatch(locale.section3_text, /\[процент\]|\[percentage\]|\[foiz\]|\[номер телефона\]/);
  });
}

test("Russian terms match the approved legal copy", () => {
  const locale = JSON.parse(readFileSync(new URL("../src/locales/ru/translation.json", import.meta.url), "utf8"));
  assert.equal(locale.section3_title, "3. Условия отмены бронирования и возврата денежных средств");
  assert.ok(locale.section3_text.includes("транзитной зоне Международного аэропорта Ташкента"));
  assert.ok(locale.section3_text.includes("Оставшиеся 70% оплаченной суммы подлежат возврату"));
});
