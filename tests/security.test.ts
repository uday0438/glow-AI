import { describe, it, expect, vi, beforeEach } from "vitest";
import { 
  validateEmail, 
  sanitizeInput, 
  generateSalt, 
  hashPassword, 
  signToken, 
  verifyToken, 
  rateLimiter,
  rateLimitStore
} from "../server.ts";

describe("Input Validation & Sanitization", () => {
  it("should validate email format correctly", () => {
    expect(validateEmail("user@example.com")).toBe(true);
    expect(validateEmail("user.name+label@domain.co.in")).toBe(true);
    expect(validateEmail("invalid-email")).toBe(false);
    expect(validateEmail("user@")).toBe(false);
    expect(validateEmail("@domain.com")).toBe(false);
  });

  it("should sanitize input from HTML tags to prevent XSS", () => {
    const maliciousInput = "<script>alert('XSS')</script>Hello & welcome!";
    const sanitized = sanitizeInput(maliciousInput);
    expect(sanitized).not.toContain("<script>");
    expect(sanitized).toContain("&lt;script&gt;");
    expect(sanitized).toContain("Hello &amp; welcome!");
  });
});

describe("Salted Password Hashing (PBKDF2)", () => {
  it("should generate a unique salt every time", () => {
    const salt1 = generateSalt();
    const salt2 = generateSalt();
    expect(salt1).toHaveLength(32); // 16 bytes hex
    expect(salt1).not.toBe(salt2);
  });

  it("should correctly hash passwords with salt and verify matches", () => {
    const password = "SuperSecretPassword123!";
    const salt = generateSalt();
    const hash = hashPassword(password, salt);

    expect(hash).toHaveLength(128); // sha256 output length in hex is 64 bytes (128 hex chars)
    expect(hashPassword(password, salt)).toBe(hash);
    expect(hashPassword("WrongPassword", salt)).not.toBe(hash);
  });
});

describe("HMAC Sessions & Token Validation (JWT-like)", () => {
  it("should sign and verify tokens correctly", () => {
    const payload = { uid: "user_123", email: "user@example.com" };
    const token = signToken(payload);
    
    expect(token.split(".")).toHaveLength(3);
    
    const verified = verifyToken(token);
    expect(verified).not.toBeNull();
    expect(verified.uid).toBe(payload.uid);
    expect(verified.email).toBe(payload.email);
  });

  it("should fail validation if signature is tampered", () => {
    const payload = { uid: "user_123", email: "user@example.com" };
    const token = signToken(payload);
    const parts = token.split(".");
    
    // Tamper with payload
    const tamperedPayload = Buffer.from(JSON.stringify({ ...payload, uid: "user_456" })).toString("base64url");
    const tamperedToken = `${parts[0]}.${tamperedPayload}.${parts[2]}`;
    
    expect(verifyToken(tamperedToken)).toBeNull();
  });
});

describe("Rate Limiter Middleware", () => {
  beforeEach(() => {
    rateLimitStore.clear();
  });

  it("should allow requests under the limit and invoke next()", () => {
    const req = { ip: "127.0.0.1", headers: {} } as any;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
    const next = vi.fn();

    const limiter = rateLimiter(2, 60000);
    
    // First request
    limiter(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();

    // Second request
    limiter(req, res, next);
    expect(next).toHaveBeenCalledTimes(2);
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should block requests exceeding the limit with 429 status", () => {
    const req = { ip: "192.168.1.1", headers: {} } as any;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
    const next = vi.fn();

    const limiter = rateLimiter(2, 60000);
    
    limiter(req, res, next); // 1st
    limiter(req, res, next); // 2nd
    limiter(req, res, next); // 3rd (exceeds)

    expect(next).toHaveBeenCalledTimes(2);
    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.stringContaining("Too many requests")
    }));
  });
});
