#!/usr/bin/env node

import "dotenv/config";

import { init } from "../src/commands/init.js";
import { publish } from "../src/commands/publish.js";
import { login } from "../src/commands/login.js";

const command = process.argv[2];

switch (command) {

    case "init":
        await init();
        break;

    case "login":
        await login();
        break;

    case "publish":
        await publish();
        break;

    default:
        console.log(`
CommitLinks CLI

Commands:
  commitlinks init
  commitlinks login
  commitlinks publish
        `);
}