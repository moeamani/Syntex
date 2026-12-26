import * as migration_20261226_141805_initial from './20261226_141805_initial';

export const migrations = [
  {
    up: migration_20261226_141805_initial.up,
    down: migration_20261226_141805_initial.down,
    name: '20261226_141805_initial'
  },
];
