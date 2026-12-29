import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {test} from 'node:test';
import type {EventBus, PluginHost} from '../../../src/api.js';
import {noopLog} from '../src/deps/host.js';
import plugin from '../src/index.js';

const events: EventBus = {emit: () => {}, on: () => () => {}};

async function start() {
	const host: PluginHost = {dataDir: await mkdtemp(path.join(tmpdir(), 'module-template-')), events, log: noopLog};
	const [command] = await plugin(host);
	return async (...args: string[]): Promise<string> => {
		const lines: string[] = [];
		await command!.run(args, {print: text => lines.push(text), clear: () => {}, exit: () => {}});
		return lines.join('\n');
	};
}

test('a note is kept and shown', async () => {
	const run = await start();
	assert.equal(await run('list'), 'No notes yet');
	assert.equal(await run('add', 'buy', 'milk'), 'Kept, 1 in all');
	assert.match(await run('list'), /buy milk/);
});

test('notes added at once are all kept', async () => {
	const run = await start();
	await Promise.all(['a', 'b', 'c'].map(text => run('add', text)));
	const shown = await run('list');
	for (const text of ['a', 'b', 'c']) assert.match(shown, new RegExp(`\\b${text}\\b`));
});

test('a wrong line says how to write it', async () => {
	const run = await start();
	await assert.rejects(run('add'), /Usage: module-template add/);
	await assert.rejects(run('what'), /Unknown subcommand "what"/);
});
