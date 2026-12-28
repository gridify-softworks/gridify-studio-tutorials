// Builds every tutorial (or the ones named) with the Angular CLI of the workspace, one after another, and tells which failed: `npm run tutorials:build` here, `npm run build` in the
// download of the tutorials (`npm run export:tutorials`), and the step of a CI that checks them all. The builds go to dist/tutorials/<folder> (the outputPath of each project).
// scripts/ng-build.mjs runs each of them: a CLI that does not exit after its build is stopped, so one of more than a hundred builds cannot hold up the rest. A CLI that gets stuck
// before that is stopped after LIMIT, and the tutorial is built once more.
//
// Usage: node scripts/tutorials-build.mjs [numbers or names of tutorials, e.g. 010 130-languages] [--configuration development]

import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ngBuild} from './ng-build.mjs';
import {findTutorials, listTutorials, printFailures, requireInstalled} from './tutorials-workspace.mjs';

/** The most time one build may take (a tutorial takes seconds), in milliseconds. */
const LIMIT = 300000;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const configurationAt = args.indexOf('--configuration');
const configuration = configurationAt >= 0 ? args[configurationAt + 1] : 'production';
const names = args.filter((arg, at) => !arg.startsWith('--') && (configurationAt < 0 || at !== configurationAt + 1));

requireInstalled(root, 'tutorials:build');

const all = listTutorials(root);
let tutorials = all;
if (names.length) {
    tutorials = [];
    for (const name of names) {
        const found = findTutorials(all, name);
        if (found.length !== 1) {
            console.error(`tutorials:build: "${name}" names ${found.length ? `${found.length} tutorials (${found.map(tutorial => tutorial.folder).join(', ')})` : 'no tutorial'}.`);
            process.exit(1);
        }
        if (!tutorials.includes(found[0])) tutorials.push(found[0]);
    }
}

const results = [];
for (const tutorial of tutorials) {
    process.stdout.write(`  ${tutorial.folder} ... `);
    const started = Date.now();
    let output = '';
    const build = () => {
        output = '';
        return ngBuild(root, tutorial.project, 'tutorials:build', {configuration, limit: LIMIT, write: text => (output += text)});
    };
    const stuck = () => output.includes('did not end within');
    let ok = await build();
    const again = !ok && stuck();
    if (again) ok = await build();
    const warnings = (output.match(/▲ \[WARNING\]|WARNING/g) ?? []).length;
    const notes = [warnings ? `${warnings} warnings` : '', again ? (stuck() ? 'got stuck twice' : 'the second try, the first one got stuck') : '', output.includes('but the Angular CLI did not exit') ? 'the Angular CLI did not exit and was stopped' : ''];
    console.log(`${ok ? 'built' : 'FAILED'} (${[`${((Date.now() - started) / 1000).toFixed(0)} s`, ...notes.filter(Boolean)].join(', ')})`);
    results.push({tutorial, ok, output});
}

const failed = results.filter(result => !result.ok);
printFailures(failed);
console.log(`\ntutorials:build: ${results.length - failed.length} of ${results.length} tutorials built${failed.length ? `, ${failed.length} failed: ${failed.map(result => result.tutorial.number).join(', ')}` : ''}.`);
process.exit(failed.length ? 1 : 0);
