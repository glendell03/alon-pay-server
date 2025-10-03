# Testing Strategy for Solana API Endpoints

## Overview

This document explains the testing approach for the Solana Pay transaction API
endpoints. Our tests validate the complete HTTP request/response cycle while
keeping dependencies isolated.

## Testing Approach: Service-Layer Mocking

### What We Test

- **HTTP Layer**: Request routing, parameter validation, response formatting
- **Controller Logic**: Error handling, status codes, response structure
- **Integration**: Full flow from HTTP request to mocked service response

### What We Mock

- **Service Layer** (`SolanaService`): We stub `createTransaction()` and
  `getBlinksData()` methods
- **Why Mock Services?**: Avoids real blockchain calls while testing API
  behavior

### What We DON'T Mock

- **Schema Validation**: Zod schemas run normally to validate inputs
- **Controller Logic**: Full controller code executes
- **HTTP Framework**: Hono routing and middleware run as-is

## Best Practices Applied

### 1. **Mock External Dependencies, Not Business Logic**

While ideally we'd mock only the blockchain connection, Deno's limitations with
ES module stubbing led us to mock at the service layer. This is a pragmatic
trade-off that still provides valuable testing:

```typescript
// ✅ What we do (pragmatic approach)
stub(SolanaService.prototype, "createTransaction", () => 
  Promise.resolve({ transaction: "...", message: "...", references: [...] })
);

// ❌ What would be ideal (but not feasible in Deno)
stub(Connection.prototype, "getLatestBlockhash", ...);
stub(createSplTransferIx, ...); // Can't stub ES module exports
```

### 2. **Test Real Validation Logic**

Schema validation runs normally, so we test actual input validation:

- Negative amounts are caught by regex validation (`/^\d+(\.\d+)?$/`)
- Invalid URLs are caught by Zod's `.url()` validator
- Missing required fields trigger appropriate errors

### 3. **Type-Safe Mocks**

All stubs are strongly typed to match service signatures:

```typescript
type CreateTransactionStub = Stub<
  SolanaService,
  [account: string, receiverAccount: string, amount: string],
  Promise<TransactionResponse>
>;
```

## Test Coverage

### GET /blinks - Metadata Endpoint

- ✅ Success with both label and icon
- ✅ Success with only label
- ✅ Success with only icon
- ✅ Success with no parameters
- ✅ Error for invalid icon URL

### POST /blinks - Transaction Creation

#### Success Cases

- ✅ Valid transaction data
- ✅ Base64 transaction response
- ✅ Decimal amount handling

#### Error Cases - Invalid Sender

- ✅ Invalid sender address
- ✅ Empty sender address
- ✅ Missing account in body

#### Error Cases - Invalid Receiver

- ✅ Invalid receiver address
- ✅ Empty receiver
- ✅ Missing receiver param

#### Error Cases - Invalid Amount

- ✅ Negative amount (schema validation)
- ✅ Zero amount (service validation)
- ✅ Non-numeric amount
- ✅ Missing amount
- ✅ Empty amount

#### Error Cases - Request Format

- ✅ Missing Content-Type (gracefully handled)
- ✅ Invalid JSON body
- ✅ Empty body

#### Edge Cases

- ✅ Query param validation precedence
- ✅ High-precision decimals
- ✅ Same sender and receiver

#### Security

- ✅ SQL injection prevention

## Running Tests

### Basic Commands

```bash
# Run all tests
deno task test

# Run specific test file
deno test features/solana/solana-api.test.ts --allow-net --allow-env --allow-read

# Watch mode
deno task test:watch
```

### Test Discovery

The project auto-discovers test files matching:

- `*.test.ts`
- `*_test.ts`

## Understanding Test Failures

### Common Scenarios

#### 1. Schema Validation vs Service Validation

Some errors are caught at different layers:

- **Schema Layer**: Negative amounts, invalid URLs → Generic "Validation failed"
- **Service Layer**: Zero amounts, invalid addresses → Specific error messages

Tests should expect errors from the layer that actually catches them.

#### 2. Hono Behavior

- Content-Type header is **optional** for JSON requests
- Malformed JSON returns 400 with plain text (not JSON) response

#### 3. Mock Limitations

Security tests (like XSS rejection) can't fully validate when mocking the
service layer, since validation happens in the mocked code.

## Future Improvements

### Ideal Testing Approach

If Deno supported ES module mocking better, we could:

1. Mock only `Connection` methods (blockchain calls)
2. Let full service logic run
3. Test complete business logic through endpoints

### Example of Ideal Approach

```typescript
// Future improvement when Deno supports module mocking
beforeEach(() => {
  stub(Connection.prototype, "getLatestBlockhash", async () => ({
    blockhash: "mock",
    lastValidBlockHeight: 123456,
  }));

  stub(Connection.prototype, "sendRawTransaction", async () => "mockTxId");
});

// Now test runs full service logic with mocked blockchain
```

## Key Takeaways

1. **Pragmatic Over Perfect**: Service-layer mocking is a reasonable compromise
   given tooling constraints
2. **Test What Matters**: Focus on API contract, validation, and error handling
3. **Type Safety**: Always type your mocks to catch errors early
4. **Document Limitations**: Be clear about what is and isn't tested
5. **Iterate**: As tools improve, refine the testing approach

## Related Files

- `solana-api.test.ts` - Main test file
- `solana.controller.ts` - Controller being tested
- `solana.service.ts` - Service layer (mocked)
- `solana.schemas.ts` - Zod schemas (tested)
