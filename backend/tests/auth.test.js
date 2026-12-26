const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const userResponse = require("../utils/userResponse");

test("userResponse never exposes password hashes or mongoose version", () => {
  const safe = userResponse({
    _id: "user-1",
    name: "Test User",
    email: "test@example.com",
    password: "$2a$secret",
    __v: 0,
    toObject() {
      return { _id: "user-1", name: "Test User", email: "test@example.com", password: "$2a$secret", __v: 0 };
    }
  });
  assert.equal(safe.password, undefined);
  assert.equal(safe.__v, undefined);
  assert.equal(safe.email, "test@example.com");
});

test("JWT tokens are signed with an expiry", () => {
  const token = jwt.sign({ id: "user-1" }, "test-secret", { expiresIn: "7d", algorithm: "HS256" });
  const decoded = jwt.verify(token, "test-secret", { algorithms: ["HS256"] });
  assert.equal(decoded.id, "user-1");
  assert.ok(decoded.exp > decoded.iat);
});

test("JWT verification rejects a token signed with another secret", () => {
  const token = jwt.sign({ id: "user-1" }, "wrong-secret");
  assert.throws(() => jwt.verify(token, "test-secret", { algorithms: ["HS256"] }));
});
