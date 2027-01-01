import type {Command, Logger} from '../../../src/api.js';
import {commandError, printStyled, sanitizeText, table} from './deps/core.js';
import type {Notes} from './notes.js';

export type CommandDeps = {notes: Notes; log: Logger};

export function createCommand({notes, log}: CommandDeps): Command {
	return {
		name: 'module-template',
		description: 'Keep short notes',
		usage: 'module-template <subcommand>',
		args: [{name: 'subcommand', description: 'What to do; see the subcommands'}],
		// What a subcommand may do without asking the user: `safe` only reads, `confirm` asks, `deny` is not for a model.
		agent: 'confirm',
		subcommands: [
			{name: 'list', usage: 'module-template list', description: 'Show the notes', agent: 'safe'},
			{name: 'add', usage: 'module-template add <text…>', description: 'Keep a note', args: [{name: 'text', description: 'The note', repeatable: true}], agent: 'confirm'},
		],
		run: async ([sub, ...words], ctx) => {
			switch (sub) {
				case 'list': {
					const all = await notes.list();
					if (all.length === 0) return ctx.print('No notes yet');
					return printStyled(ctx, [table(all.map((text, i) => [String(i + 1), sanitizeText(text, 500)]), {head: ['No', 'Note']})]);
				}
				case 'add': {
					const text = words.join(' ').trim();
					if (text === '') throw commandError('usage', 'Usage: module-template add <text…>');
					const count = await notes.add(text);
					// The log says what happened, never the user's text.
					log.info('note added', {count});
					return ctx.print(`Kept, ${count} in all`);
				}
				default:
					throw commandError('usage', `Unknown subcommand "${sanitizeText(sub ?? '', 40)}". See module-template help`);
			}
		},
	};
}
