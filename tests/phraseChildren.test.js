import test from "node:test";
import assert from "node:assert/strict";
import { adjustChildren, phraseDeletionIds } from "../src/phraseChildren.js";

test("cropping a parent crops manual children and removes unusable ones", () => {
  const children = [
    { id: "one", start: 1, end: 5, parentId: "p" },
    { id: "two", start: 5, end: 9, parentId: "p" },
    { id: "three", start: 9, end: 10, parentId: "p" },
  ];
  assert.deepEqual(adjustChildren({ start: 3, end: 8 }, children), {
    save: [
      { ...children[0], start: 3 },
      { ...children[1], end: 8 },
    ],
    remove: ["three"],
  });
  assert.deepEqual(
    phraseDeletionIds({ id: "p" }, [...children, { id: "other" }]),
    ["p", "one", "two", "three"],
  );
});

test("parent changes recalculate automatic split boundaries", () => {
  const children = [0, 1].map((splitIndex) => ({
    id: String(splitIndex),
    splitGroup: "group",
    splitIndex,
    splitCount: 2,
    start: 0,
    end: 2,
  }));
  const result = adjustChildren({ start: 3, end: 9 }, children);
  assert.deepEqual(
    result.save.map(({ start, end }) => [start, end]),
    [
      [3, 6],
      [6, 9],
    ],
  );
  assert.throws(
    () => adjustChildren({ start: 0, end: 0.4 }, children),
    /too short/,
  );
});
