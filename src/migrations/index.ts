import * as migration_20261226_141805_initial from './20261226_141805_initial';
import * as migration_20261227_014546_site_text from './20261227_014546_site_text';
import * as migration_20261227_022629_process_plays from './20261227_022629_process_plays';

export const migrations = [
  {
    up: migration_20261226_141805_initial.up,
    down: migration_20261226_141805_initial.down,
    name: '20261226_141805_initial',
  },
  {
    up: migration_20261227_014546_site_text.up,
    down: migration_20261227_014546_site_text.down,
    name: '20261227_014546_site_text',
  },
  {
    up: migration_20261227_022629_process_plays.up,
    down: migration_20261227_022629_process_plays.down,
    name: '20261227_022629_process_plays'
  },
];
