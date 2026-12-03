import { describe, expect, it } from "vitest";
import { CoreError } from "@core/contracts";
import { credentialStoreMode, defaultConfigDir } from "../src/index.js";

describe("defaultConfigDir", () => {
  it("prefers CORE_CONFIG_DIR", () => {
    expect(defaultConfigDir({ CORE_CONFIG_DIR: "/custom", XDG_CONFIG_HOME: "/xdg" }, "linux", "/home/me")).toBe("/custom");
  });

  it("then $XDG_CONFIG_HOME/core", () => {
    expect(defaultConfigDir({ XDG_CONFIG_HOME: "/xdg" }, "linux", "/home/me")).toBe("/xdg/core");
    expect(defaultConfigDir({ XDG_CONFIG_HOME: "/xdg" }, "darwin", "/Users/me")).toBe("/xdg/core");
  });

  it("then ~/.config/core", () => {
    expect(defaultConfigDir({}, "linux", "/home/me")).toBe("/home/me/.config/core");
    expect(defaultConfigDir({}, "darwin", "/Users/me")).toBe("/Users/me/.config/core");
  });

  it("ignores empty variables", () => {
    expect(defaultConfigDir({ CORE_CONFIG_DIR: "", XDG_CONFIG_HOME: "" }, "linux", "/home/me")).toBe("/home/me/.config/core");
  });

  describe("on win32", () => {
    it("uses %APPDATA%\\core", () => {
      expect(defaultConfigDir({ APPDATA: "C:\\Users\\me\\AppData\\Roaming" }, "win32", "C:\\Users\\me")).toBe(
        "C:\\Users\\me\\AppData\\Roaming\\core",
      );
    });

    it("still prefers CORE_CONFIG_DIR and then XDG_CONFIG_HOME", () => {
      const env = { CORE_CONFIG_DIR: "D:\\core", XDG_CONFIG_HOME: "D:\\xdg", APPDATA: "C:\\Roaming" };
      expect(defaultConfigDir(env, "win32", "C:\\Users\\me")).toBe("D:\\core");
      expect(defaultConfigDir({ XDG_CONFIG_HOME: "D:\\xdg", APPDATA: "C:\\Roaming" }, "win32", "C:\\Users\\me")).toBe(
        "D:\\xdg\\core",
      );
    });

    it("falls back to the home directory without APPDATA", () => {
      expect(defaultConfigDir({}, "win32", "C:\\Users\\me")).toBe("C:\\Users\\me\\.config\\core");
    });
  });

  it("does not use APPDATA outside win32", () => {
    expect(defaultConfigDir({ APPDATA: "/ignored" }, "linux", "/home/me")).toBe("/home/me/.config/core");
  });
});

describe("credentialStoreMode", () => {
  it("defaults to auto when unset or empty", () => {
    expect(credentialStoreMode(undefined)).toBe("auto");
    expect(credentialStoreMode("")).toBe("auto");
  });

  it("accepts auto, keychain and file", () => {
    for (const mode of ["auto", "keychain", "file"] as const) expect(credentialStoreMode(mode)).toBe(mode);
  });

  it("rejects anything else as a bad request", () => {
    const err = (() => {
      try {
        credentialStoreMode("vault");
      } catch (e) {
        return e;
      }
    })();
    expect(err).toBeInstanceOf(CoreError);
    expect((err as CoreError).code).toBe("bad_request");
    expect((err as CoreError).message).toBe("CORE_CREDENTIAL_STORE must be auto, keychain or file");
  });
});
