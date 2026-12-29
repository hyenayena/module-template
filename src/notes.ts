import {readFile} from 'node:fs/promises';
import {writeFileAtomic} from './deps/host.js';

export type Notes = {
	list(): Promise<string[]>;
	/** Keeps the note and gives how many there are. */
	add(text: string): Promise<number>;
};

/** The notes in one file of the module's data folder. */
export function createNotes(file: string): Notes {
	const list = async (): Promise<string[]> => {
		try {
			return JSON.parse(await readFile(file, 'utf8')) as string[];
		} catch (err) {
			if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
			throw err;
		}
	};
	// One after another, so two at once do not lose a note.
	let last: Promise<unknown> = Promise.resolve();
	return {
		list,
		add: text => {
			const next = last.then(async () => {
				const all = [...(await list()), text];
				await writeFileAtomic(file, `${JSON.stringify(all, null, '\t')}\n`);
				return all.length;
			});
			// quiet: the caller gets the failure; the next note does not wait for it
			last = next.catch(() => undefined);
			return next;
		},
	};
}
