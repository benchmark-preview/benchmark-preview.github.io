// The generated task catalogue determines every listed input and count.
export function inputKinds(input) {
  return [...new Set(input.sourceModalities?.length ? input.sourceModalities : [input.source_modality ?? input.kind])].filter(Boolean);
}

export function datasetKinds(dataset) {
  return [...new Set((dataset.inputs ?? []).flatMap(inputKinds))];
}

export function catalogGroups(datasets) {
  const groups = new Map();
  for (const dataset of datasets) {
    const key = dataset.seriesId ?? dataset.id;
    if (!groups.has(key)) groups.set(key, { key, series: dataset.series, items: [] });
    groups.get(key).items.push(dataset);
  }
  return [...groups.values()];
}

export function taskCount(datasets) {
  return datasets.reduce((count, dataset) => count + (dataset.taskDetails?.length ?? dataset.tasks?.length ?? 0), 0);
}

export function datasetTasks(dataset) {
  const classes = {
    classification: "Classification",
    binary_classification: "Classification",
    multiclass_classification: "Classification",
    multilabel_classification: "Multilabel classification",
    regression: "Regression",
  };
  return [...new Set((dataset.tasks ?? []).map(type => classes[type.toLowerCase().replaceAll(" ", "_")] ?? type))];
}
