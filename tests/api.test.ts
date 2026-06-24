import { describe, it, expect, vi } from "vitest";
import { authenticateUser, signToken } from "../server.ts";

describe("API Access Control & IDOR Protection (authenticateUser)", () => {
  it("should fail with 401 when no Authorization header is provided", () => {
    const req = { headers: {}, params: { userId: "user_A" } } as any;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
    const next = vi.fn();

    authenticateUser(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.stringContaining("No token provided")
    }));
  });

  it("should fail with 401 when invalid Bearer token is provided", () => {
    const req = { headers: { authorization: "Bearer invalid.token.signature" }, params: { userId: "user_A" } } as any;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
    const next = vi.fn();

    authenticateUser(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.stringContaining("Invalid or expired token")
    }));
  });

  it("should fail with 403 (IDOR Blocked) when accessing another user's resource", () => {
    // Sign a token for user_B
    const token = signToken({ uid: "user_B", email: "userB@example.com" });
    
    // Request resource belonging to user_A
    const req = { 
      headers: { authorization: `Bearer ${token}` }, 
      params: { userId: "user_A" } 
    } as any;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
    const next = vi.fn();

    authenticateUser(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.stringContaining("access your own data")
    }));
  });

  it("should succeed and invoke next() when accessing own resource with valid token", () => {
    // Sign a token for user_A
    const token = signToken({ uid: "user_A", email: "userA@example.com" });
    
    // Request resource belonging to user_A
    const req = { 
      headers: { authorization: `Bearer ${token}` }, 
      params: { userId: "user_A" } 
    } as any;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
    const next = vi.fn();

    authenticateUser(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(req.user).toBeDefined();
    expect(req.user.uid).toBe("user_A");
  });
});
