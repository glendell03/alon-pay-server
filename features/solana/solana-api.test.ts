import { afterEach, beforeEach, describe, it } from "@std/testing/bdd";
import { assertEquals, assertExists } from "@std/assert";
import { type Stub, stub } from "@std/testing/mock";
import { Keypair } from "@solana/web3.js";
import app from "../../main.ts";
import { SolanaService } from "./solana.service.ts";

type CreateTransactionStub = Stub<
  SolanaService,
  [account: string, receiverAccount: string, amount: string],
  any
>;

type GetBlinksDataStub = Stub<
  SolanaService,
  [label: string | null, icon: string | null],
  Promise<{ label: string | null; icon: string | null }>
>;

describe("Solana Transaction API Endpoints - Mocked Tests", () => {
  let mockSender: Keypair;
  let mockReceiver: Keypair;
  let createTransactionStub: CreateTransactionStub;
  let getBlinksDataStub: GetBlinksDataStub;

  beforeEach(() => {
    mockSender = Keypair.generate();
    mockReceiver = Keypair.generate();

    createTransactionStub = stub(
      SolanaService.prototype,
      "createTransaction",
      () =>
        Promise.resolve({
          transaction: "bW9ja2VkVHJhbnNhY3Rpb25CYXNlNjQ=",
          message: "Thank you for your payment!",
        }),
    );

    getBlinksDataStub = stub(
      SolanaService.prototype,
      "getBlinksData",
      (label: string | null, icon: string | null) =>
        Promise.resolve({
          label,
          icon,
        }),
    );
  });

  afterEach(() => {
    createTransactionStub.restore();
    getBlinksDataStub.restore();
  });

  describe("GET /blinks - Blinks Metadata Endpoint", () => {
    describe("Success Cases", () => {
      it("should return 200 with both label and icon", async () => {
        const res = await app.request(
          "/blinks?label=Starbucks&icon=https://example.com/icon.png",
        );

        assertEquals(res.status, 200);
        const data = await res.json();
        assertEquals(data.label, "Starbucks");
        assertEquals(data.icon, "https://example.com/icon.png");
      });

      it("should return 200 with only label", async () => {
        const res = await app.request("/blinks?label=Coffee");

        assertEquals(res.status, 200);
        const data = await res.json();
        assertEquals(data.label, "Coffee");
        assertEquals(data.icon, null);
      });

      it("should return 200 with only icon", async () => {
        const res = await app.request(
          "/blinks?icon=https://example.com/icon.png",
        );

        assertEquals(res.status, 200);
        const data = await res.json();
        assertEquals(data.label, null);
        assertEquals(data.icon, "https://example.com/icon.png");
      });

      it("should return 200 with no query params", async () => {
        const res = await app.request("/blinks");

        assertEquals(res.status, 200);
        const data = await res.json();
        assertEquals(data.label, null);
        assertEquals(data.icon, null);
      });
    });

    describe("Error Cases", () => {
      it("should return 400 for invalid icon URL", async () => {
        const res = await app.request("/blinks?icon=not-a-url");

        assertEquals(res.status, 400);
      });
    });
  });

  describe("POST /blinks - Create Transaction Endpoint", () => {
    describe("Success Cases", () => {
      it("should return 200 with valid transaction data", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=1`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 200);
        const data = await res.json();
        assertExists(data.transaction);
        assertEquals(data.message, "Thank you for your payment!");
      });

      it("should return transaction as base64 string", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=5.5`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 200);
        const data = await res.json();
        assertExists(data.transaction);
        assertEquals(data.transaction, "bW9ja2VkVHJhbnNhY3Rpb25CYXNlNjQ=");
      });

      it("should handle decimal amounts", async () => {
        const amounts = ["0.1", "1.5", "10.99"];

        for (const amount of amounts) {
          const res = await app.request(
            `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=${amount}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                account: mockSender.publicKey.toBase58(),
              }),
            },
          );

          assertEquals(res.status, 200);
          const data = await res.json();
          assertExists(data.transaction);
        }
      });
    });

    describe("Error Cases - Invalid Sender (400)", () => {
      it("should return 400 for invalid sender address", async () => {
        createTransactionStub.restore();
        createTransactionStub = stub(
          SolanaService.prototype,
          "createTransaction",
          () => Promise.reject(new Error("Invalid sender account address")),
        );

        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=1`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: "invalid-address",
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
        assertEquals(data.message, "Invalid sender account address");
      });

      it("should return 400 for empty sender address", async () => {
        createTransactionStub.restore();
        createTransactionStub = stub(
          SolanaService.prototype,
          "createTransaction",
          () => Promise.reject(new Error("Invalid sender account address")),
        );

        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=1`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: "",
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
      });

      it("should return 400 for missing account in body", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=1`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
      });
    });

    describe("Error Cases - Invalid Receiver (400)", () => {
      it("should return 400 for invalid receiver address", async () => {
        createTransactionStub.restore();
        createTransactionStub = stub(
          SolanaService.prototype,
          "createTransaction",
          () => Promise.reject(new Error("Invalid receiver account address")),
        );

        const res = await app.request(
          "/blinks?receiver=invalid-address&amount=1",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
        assertEquals(data.message, "Invalid receiver account address");
      });

      it("should return 400 for empty receiver", async () => {
        const res = await app.request("/blinks?receiver=&amount=1", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            account: mockSender.publicKey.toBase58(),
          }),
        });

        assertEquals(res.status, 400);
        const data = await res.json();
      });

      it("should return 400 for missing receiver query param", async () => {
        const res = await app.request("/blinks?amount=1", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            account: mockSender.publicKey.toBase58(),
          }),
        });

        assertEquals(res.status, 400);
        const data = await res.json();
      });
    });

    describe("Error Cases - Invalid Amount (400)", () => {
      it("should return 400 for negative amount", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=-1`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
      });

      it("should return 400 for zero amount", async () => {
        createTransactionStub.restore();
        createTransactionStub = stub(
          SolanaService.prototype,
          "createTransaction",
          () => Promise.reject(new Error("Amount must be a positive number")),
        );

        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=0`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
        assertEquals(data.message, "Amount must be a positive number");
      });

      it("should return 400 for non-numeric amount", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=abc`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
      });

      it("should return 400 for missing amount", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
      });

      it("should return 400 for empty amount", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
      });
    });

    describe("Error Cases - Invalid Request Format", () => {
      it("should handle missing Content-Type header gracefully", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=1`,
          {
            method: "POST",
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals([200, 400].includes(res.status), true);
      });

      it("should return 400 for invalid JSON body", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=1`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "invalid json",
          },
        );

        assertEquals(res.status, 400);
      });

      it("should return 400 for empty body", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=1`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          },
        );

        assertEquals(res.status, 400);
      });
    });

    describe("Edge Cases - Special Scenarios", () => {
      it("should validate query params before processing body", async () => {
        const res = await app.request("/blinks?receiver=invalid&amount=-1", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            account: "also-invalid",
          }),
        });

        assertEquals(res.status, 400);
        const data = await res.json();
      });

      it("should handle very precise decimal amounts", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=0.123456789`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 200);
        const data = await res.json();
      });

      it("should handle same sender and receiver", async () => {
        const sameAddress = mockSender.publicKey.toBase58();
        const res = await app.request(
          `/blinks?receiver=${sameAddress}&amount=1`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: sameAddress,
            }),
          },
        );

        assertExists(res);
        assertEquals(res.status >= 200 && res.status < 500, true);
      });
    });

    describe("Security Tests", () => {
      it("should reject SQL injection in amount", async () => {
        const res = await app.request(
          `/blinks?receiver=${mockReceiver.publicKey.toBase58()}&amount=1;DROP TABLE`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              account: mockSender.publicKey.toBase58(),
            }),
          },
        );

        assertEquals(res.status, 400);
        const data = await res.json();
      });
    });
  });
});
