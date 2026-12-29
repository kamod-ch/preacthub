import { spawnSync } from "node:child_process";
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// File-backed stdout works in CI environments that disallow IPC sockets.
export function runCli(args: string[]) {
  const dir = mkdtempSync(join(tmpdir(), "preacthub-cli-"));
  const path = join(dir, "stdout");
  const fd = openSync(path, "w");
  try {
    const result = spawnSync(process.execPath, args, { stdio: ["ignore", fd, "inherit"] });
    if (result.error) throw result.error;
    return { status: result.status, stdout: readFileSync(path, "utf8") };
  } finally {
    closeSync(fd);
    rmSync(dir, { recursive: true, force: true });
  }
}
