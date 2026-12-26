const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const userResponse = require("../utils/userResponse");

test("userResponse never exposes password hashes or mongoose version", () => {
  const safe = userResponse({ _id: "user-1", name: "Test User", email: "test@example.com", password: "$2a$secret", __v: 0,
    toObject() { return { _id: "user-1", name: "Test User", email: "test@example.com", password: "$2a$secret", __v: 0 }; } });
  assert.equal(safe.password, undefined);
  assert.equal(safe.__v, undefined);
  assert.equal(safe.email, "test@example.com");
});

test("JWT tokens are signed with an expiry and verified using HS256", () => {
  const token = jwt.sign({ id: "user-1" }, "test-secret", { expiresIn: "7d", algorithm: "HS256" });
  const decoded = jwt.verify(token, "test-secret", { algorithms: ["HS256"] });
  assert.equal(decoded.id, "user-1");
  assert.ok(decoded.exp > decoded.iat);
});

test("JWT verification rejects tokens signed with another secret", () => {
  const token = jwt.sign({ id: "user-1" }, "wrong-secret");
  assert.throws(() => jwt.verify(token, "test-secret", { algorithms: ["HS256"] }));
});

test("rate limiter blocks requests after the configured threshold", async () => {
  const rateLimit = require("../utils/rateLimit");
  const middleware = rateLimit({ windowMs: 60_000, max: 1 });
  const makeResponse = () => ({ headers: {}, statusCode: 200, setHeader(k,v){this.headers[k]=v;return this;}, status(code){this.statusCode=code;return this;}, json(body){this.body=body;return this;} });
  let nextCalls = 0;
  const req = { ip: "test-client" };
  const first = makeResponse();
  middleware(req, first, () => nextCalls++);
  const second = makeResponse();
  middleware(req, second, () => nextCalls++);
  assert.equal(nextCalls, 1);
  assert.equal(second.statusCode, 429);
});

const test = require("node:test");
const assert = require("node:assert/strict");
const authenticate = require("../middleware/auth");

test("authentication middleware rejects requests without a bearer token", async () => {
  const req = { headers: {} };
  const res = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  let nextCalled = false;
  await authenticate(req, res, () => { nextCalled = true; });
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.message, "Authentication required");
  assert.equal(nextCalled, false);
});
