import { expect, test } from "@playwright/test";

test("fixture denies anonymous reads, invalid login and payment actions", async ({ request }) => {
  for (const [endpoint, path, args] of [
    ["query", "wallet:listTransactions", {}],
    ["action", "auth:signIn", {
      provider: "password",
      params: { flow: "signIn", email: "josh@example.com", password: "wrong" },
    }],
    ["action", "wallet:topUp", { amount: 100 }],
  ]) {
    const response = await request.post(`http://127.0.0.1:3219/api/${endpoint}`, {
      data: { path, args: [args] },
    });
    expect(response.status()).toBe(560);
    expect(await response.json()).toMatchObject({ status: "error" });
  }
});
