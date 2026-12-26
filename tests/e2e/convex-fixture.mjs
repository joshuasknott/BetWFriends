// Only the HTTP calls used by Next's auth proxy and server components.
// No Convex CLI, outbound requests, mutations, or payment actions.
import { createServer } from "node:http";
import { json } from "node:stream/consumers";

const createdAt = Date.UTC(2025, 0, 1);
const members = ["Josh", "Mark", "Jenny", "Sam", "Alex", "Priya"].map((name) => ({
  _id: `membership-${name}`, joinedAt: createdAt, userId: name,
  user: { id: name, name, avatarColor: "#6138db" },
}));
const me = { ...members[0].user, email: "josh@example.com", balance: 3300, createdAt };
const group = {
  id: "squad", name: "Saturday Squad", inviteCode: "LUCKY-FOX-42",
  emoji: "⚽", color: "#6138db", createdAt, createdById: me.id, members, bets: [],
};
const queries = new Map([
  ["profile:getMe", me],
  ["profile:getProfileStats", {
    groupsCount: 1, betsCreatedCount: 0, wagersCount: 0, settledCount: 0, totalStakedOnSettled: 0,
  }],
  ["groups:listMyGroups", [group]],
  ["bets:listActiveBets", []],
  ["wallet:listTransactions", {
    balance: me.balance,
    transactions: [{ id: "deposit", type: "topup", note: "Demo credit", amount: me.balance, createdAt }],
  }],
]);

// Convex Auth middleware reads JWT timestamps when deciding whether to refresh.
const iat = Math.floor(Date.now() / 1000);
const claims = Buffer.from(JSON.stringify({ sub: me.id, iat, exp: iat + 3600 })).toString("base64url");
const token = `fixture.${claims}.fixture`;

createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/ready") return res.end("ready");
  res.setHeader("Content-Type", "application/json");
  const success = (value) => res.end(JSON.stringify({ status: "success", value }));
  const reject = () => {
    res.statusCode = 560; // Convex function error
    res.end(JSON.stringify({ status: "error", errorMessage: "Invalid credentials or unsupported request" }));
  };
  if (req.method !== "POST") return reject();
  try {
    const { path, args: [args] } = await json(req);
    if (req.url === "/api/action" && path === "auth:signIn") {
      const { email, password, flow } = args.params;
      if (args.provider !== "password" || flow !== "signIn" ||
          email !== me.email || password !== "password") return reject();
      return success({ tokens: { token, refreshToken: "fixture" } });
    }
    if (req.url !== "/api/query") return reject();
    const authenticated = req.headers.authorization === `Bearer ${token}`;
    if (path === "auth:isAuthenticated") return success(authenticated);
    if (!authenticated) return reject();
    if (path === "groups:getGroup") return success(args.groupId === group.id ? group : null);
    if (queries.has(path)) return success(queries.get(path));
    return reject();
  } catch {
    return reject();
  }
}).listen(3219, "127.0.0.1");
