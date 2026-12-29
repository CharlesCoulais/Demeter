import { readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

async function findTests(directory) {
    const files = [];

    for (const entry of await readdir(directory, {
        withFileTypes: true
    })) {
        const path = join(directory, entry.name);

        if (entry.isDirectory()) {
            files.push(...await findTests(path));
        } else if (entry.name.endsWith(".test.js")) {
            files.push(path);
        }
    }

    return files;
}

const directory = resolve("tests");
const files = await findTests(directory);

if (files.length === 0) {
    console.error("No test files found.");
    process.exitCode = 1;
} else {
    for (const file of files) {
        console.log(`Loading ${file}`);
        await import(pathToFileURL(file).href);
    }
}