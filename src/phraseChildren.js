// A split group covers its parent evenly until the user converts it to manual.
export function adjustChildren(parent, children) {
  const save = [];
  const remove = [];
  for (const child of children) {
    let start, end;
    if (child.splitGroup) {
      const length = parent.end - parent.start;
      if (length / child.splitCount < 0.3 - 1e-9)
        throw new Error(
          "This phrase is too short for its automatic split. Convert the split to adjustable phrases first.",
        );
      start = parent.start + (length * child.splitIndex) / child.splitCount;
      end = parent.start + (length * (child.splitIndex + 1)) / child.splitCount;
    } else {
      start = Math.max(parent.start, child.start);
      end = Math.min(parent.end, child.end);
    }
    if (end - start < 0.3 - 1e-9) remove.push(child.id);
    else save.push({ ...child, start, end });
  }
  return { save, remove };
}

export function phraseDeletionIds(parent, phrases) {
  return [
    parent.id,
    ...phrases
      .filter((item) => item.parentId === parent.id)
      .map((item) => item.id),
  ];
}
