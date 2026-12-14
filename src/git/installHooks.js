import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

export function installHook() {

    const gitDir = execFileSync(
        "git",
        ["rev-parse", "--git-path", "hooks"],
        { encoding: "utf8" }
    ).trim();

    const hookPath = path.resolve(gitDir, "post-commit");

    if (fs.existsSync(hookPath)) {
        console.log("A post-commit hook already exists.");
        return;
    }

    const hookContent = `#!/bin/sh
commitlinks publish
`;

    fs.writeFileSync(hookPath, hookContent);

    console.log("CommitLinks hook installed!");
}