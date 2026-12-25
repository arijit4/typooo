import { describe, expect, it } from "vitest";
import { parseBackup } from "./backup";

describe("parseBackup", () => {
  it("accepts backups using the current app name", () => {
    const backup = parseBackup(JSON.stringify({ app: "typooo", version: 1, exportedAt: "now", data: {} }));
    expect(backup.app).toBe("typooo");
  });

  it("accepts and normalizes backups from the previous app name", () => {
    const backup = parseBackup(JSON.stringify({ app: "typewise", version: 1, exportedAt: "now", data: {} }));
    expect(backup.app).toBe("typooo");
  });
});
