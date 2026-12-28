// `ng build <project>` for the exports (scripts/export-playground-site.mjs, scripts/export-web.mjs) and for the builds of the tutorials (scripts/tutorials-build.mjs, which goes into the
// download of the tutorials with this file), with a watch on its end.
//
// What the Angular CLI writes comes to the console as it is written. The build counts when the CLI exits with 0, or when it reported the build complete and its output location
// ("Application bundle generation complete", "Output location") and then did not exit within 15 seconds: on some computers the CLI keeps something open after the build, and an
// export would wait for it for ever, so it is stopped then. A build that failed does not count, and a CLI that does not exit after it reported the failure is stopped the same way.
// With a `limit`, a CLI that reports nothing at all is stopped too: that build does not count.

import {spawn} from 'node:child_process';
import {join} from 'node:path';

/** The time the CLI has to exit by itself after it reported the end of the build. */
const GRACE = 15000;
const ANSI = /\u001b\[[0-9;?]*[A-Za-z]/g;

/**
 * Builds a project of angular.json in the workspace `root`; the messages of the watch start with `name` (the script that asks). Resolves `true` when the build counts
 * (see above), `false` when it failed or the CLI did not start.
 * - `configuration`: `production` when nothing is said.
 * - `write`: takes the texts of the CLI and of the watch in place of the console.
 * - `limit`: the most milliseconds until the CLI reports the end of the build; without it there is no limit.
 */
export function ngBuild(root, project, name = 'ng-build', {configuration = 'production', write, limit} = {}) {
    const ng = join(root, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
    const say = write ? text => write(`${text}\n`) : console.log;
    return new Promise(done => {
        const child = spawn(process.execPath, [ng, 'build', project, '--configuration', configuration], {
            cwd: root,
            stdio: ['ignore', 'pipe', 'pipe'],
            env: {...process.env, NG_CLI_ANALYTICS: process.env.NG_CLI_ANALYTICS ?? 'false', ...(write ? {} : {FORCE_COLOR: process.env.FORCE_COLOR ?? '1'})},
        });
        let tail = '';
        let complete = false;
        let failed = false;
        let located = false;
        let stopped = false;
        let timer;
        let finished = false;
        const stop = (message, signal) => {
            stopped = true;
            say(`${name}: ${message}: it is stopped.`);
            child.kill(signal);
        };
        const late = limit && setTimeout(() => stop(`the build of ${project} did not end within ${Math.round(limit / 1000)} seconds`, 'SIGKILL'), limit);
        const finish = ok => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            clearTimeout(late);
            done(ok);
        };
        const follow = (chunk, out) => {
            // After the CLI was stopped, what it started may still write how it ended (esbuild: "all goroutines are asleep"): that is not the build.
            if (stopped) return;
            if (write) write(chunk.toString('utf8'));
            else out.write(chunk);
            // The tail of what came before, so a phrase split between two chunks is found too.
            const text = tail + chunk.toString('utf8').replace(ANSI, '');
            if (/Application bundle generation complete/.test(text)) complete = true;
            if (/Application bundle generation failed/.test(text)) failed = true;
            if (/Output location/.test(text)) located = true;
            tail = text.slice(-200);
            if (((complete && located) || failed) && timer === undefined) {
                clearTimeout(late);
                timer = setTimeout(() => stop(`the build of ${project} ${failed ? 'failed' : 'is complete'}, but the Angular CLI did not exit`), GRACE);
            }
        };
        child.stdout.on('data', chunk => follow(chunk, process.stdout));
        child.stderr.on('data', chunk => follow(chunk, process.stderr));
        child.on('error', error => {
            const text = `${name}: the Angular CLI did not start (${error.message}): is npm install done?`;
            if (write) write(`${text}\n`);
            else console.error(text);
            finish(false);
        });
        const ended = code => finish(code === 0 || (stopped && complete && !failed));
        child.on('close', ended);
        // What the CLI started may keep the pipes open after it exited: then its end is taken from 'exit', two seconds later.
        child.on('exit', code =>
            setTimeout(() => {
                child.stdout.destroy();
                child.stderr.destroy();
                ended(code);
            }, 2000).unref()
        );
    });
}
