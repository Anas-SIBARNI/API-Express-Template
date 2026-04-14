import request from "supertest";
import { expect, describe, it } from "vitest";
import app from "../app";

describe("API Health Check", () => {
    it("should return status ok", async () => {
        const response = await request(app).get("/health");
        
        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: 'ok' });
    });
});