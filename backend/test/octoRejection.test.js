import test from "node:test";
import assert from "node:assert/strict";
import { isOctoCredentialRejection, PAYMENT_UNAVAILABLE_ERROR } from "../octoRejection.js";

test("OCTO wrong secret response is definitive auth failure", () => {
  assert.equal(isOctoCredentialRejection(401, {error:2,errMessage:"Maxfiy kalit noto'g'ri"}), true);
  assert.equal(isOctoCredentialRejection(401, {error:2,errMessage:"Wrong secret"}), true);
});
test("other errors must not be treated as definitive authentication rejection", () => {
  for (const [status, body] of [
    [400,{error:2}], [429,{error:2}], [500,{error:2}], [200,{error:0}],
    [401,{error:0}], [503,null]
  ]) assert.equal(isOctoCredentialRejection(status,body),false);
});
test("guest response hides merchant credentials and error details", () => {
  assert.equal(PAYMENT_UNAVAILABLE_ERROR.code, "PAYMENT_PROVIDER_UNAVAILABLE");
  assert.ok(!/secret|kalit|shop|credential/i.test(PAYMENT_UNAVAILABLE_ERROR.error));
});
