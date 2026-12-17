import { catalogGroups, datasetKinds } from './catalog-view.mjs?v=19';

export function guideCatalog(index) {
  return catalogGroups(index).map(({ key, series, items }) => [
    key,
    series ?? items[0].name,
    [...new Set(items.flatMap(datasetKinds))],
    items.map(({ id, name }) => ({ id, name })),
  ]).sort((a, b) => a[1].localeCompare(b[1]));
}
