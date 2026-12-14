import { installHook } from "../git/installHooks.js";

export async function init() {

    try {
        installHook();
    }
    catch (error) {
        console.error("Could not initialize CommitLinks.");
        console.error(error.message);
    }
}