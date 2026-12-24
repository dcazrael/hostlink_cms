import * as migration_20260614_210456 from './20260614_210456';
import * as migration_20261116_231630_dependency_upgrade from './20261116_231630_dependency_upgrade';
import * as migration_20261214_023914_listing_pricing from './20261214_023914_listing_pricing';
import * as migration_20261224_122852_slider_max from './20261224_122852_slider_max';

export const migrations = [
  {
    up: migration_20260614_210456.up,
    down: migration_20260614_210456.down,
    name: '20260614_210456',
  },
  {
    up: migration_20261116_231630_dependency_upgrade.up,
    down: migration_20261116_231630_dependency_upgrade.down,
    name: '20261116_231630_dependency_upgrade',
  },
  {
    up: migration_20261214_023914_listing_pricing.up,
    down: migration_20261214_023914_listing_pricing.down,
    name: '20261214_023914_listing_pricing',
  },
  {
    up: migration_20261224_122852_slider_max.up,
    down: migration_20261224_122852_slider_max.down,
    name: '20261224_122852_slider_max',
  },
];
