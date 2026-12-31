import { describe, test, expect } from "@jest/globals";

import { canManagePost } from "../../policies/postPolicy.js";

describe("Post Authorization Policy", () => {
  const post = {
    id: 1,
    userId: 10,
  };

  test("should allow post owner to manage their post", () => {
    const user = {
      id: 10,
      role: "user",
    };

    expect(canManagePost(user, post)).toBe(true);
  });

  test("should allow admin to manage any post", () => {
    const admin = {
      id: 20,
      role: "admin",
    };

    expect(canManagePost(admin, post)).toBe(true);
  });

  test("should prevent other users from managing someone else post", () => {
    const user = {
      id: 30,
      role: "user",
    };

    expect(canManagePost(user, post)).toBe(false);
  });

  test("should prevent unauthenticated users from managing posts", () => {
    expect(canManagePost(null, post)).toBe(false);
  });
});
