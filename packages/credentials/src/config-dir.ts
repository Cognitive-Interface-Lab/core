import { posix, win32 } from "node:path";
import { CoreError } from "@core/contracts";

/**
 * Where core keeps its config and the saved sign-ins' file store:
 * `$CORE_CONFIG_DIR`, else `$XDG_CONFIG_HOME/core`, else `%APPDATA%\core` on Windows, else `~/.config/core`.
 * The CLI and any service reusing `core login` sign-ins resolve it here, so they always agree.
 */
export function defaultConfigDir(env: Record<string, string | undefined>, platform: NodeJS.Platform, home: string): string {
  const path = platform === "win32" ? win32 : posix;
  if (env["CORE_CONFIG_DIR"]) return env["CORE_CONFIG_DIR"];
  if (env["XDG_CONFIG_HOME"]) return path.join(env["XDG_CONFIG_HOME"], "core");
  if (platform === "win32" && env["APPDATA"]) return path.join(env["APPDATA"], "core");
  return path.join(home, ".config", "core");
}

/** `CORE_CREDENTIAL_STORE`: unset or empty means `auto`; anything but auto, keychain or file is a bad request. */
export function credentialStoreMode(value: string | undefined): "auto" | "keychain" | "file" {
  if (value === undefined || value === "") return "auto";
  if (value === "auto" || value === "keychain" || value === "file") return value;
  throw new CoreError("bad_request", "CORE_CREDENTIAL_STORE must be auto, keychain or file");
}
