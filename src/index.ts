import path from 'node:path';
import type {ModulePlugin} from '../../../src/api.js';
import {createCommand} from './commands.js';
import {noopLog} from './deps/host.js';
import {createNotes} from './notes.js';

const plugin: ModulePlugin = host => [createCommand({notes: createNotes(path.join(host.dataDir, 'notes.json')), log: host.log ?? noopLog})];

export default plugin;
