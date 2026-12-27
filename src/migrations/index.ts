import * as migration_20261226_141805_initial from './20261226_141805_initial';
import * as migration_20261227_014546_site_text from './20261227_014546_site_text';

export const migrations = [
  {
    up: migration_20261226_141805_initial.up,
    down: migration_20261226_141805_initial.down,
    name: '20261226_141805_initial',
  },
  {
    up: migration_20261227_014546_site_text.up,
    down: migration_20261227_014546_site_text.down,
    name: '20261227_014546_site_text'
  },
];
