import assert from "node:assert/strict";
import test from "node:test";
import { splitInstallments } from "../src/utils/installments";

test("R$ 100,00 em 3 vezes fecha o total, com a sobra na primeira", () => {
  assert.deepEqual(splitInstallments(10000, 3), [3334, 3333, 3333]);
});

test("a soma das parcelas é sempre o total", () => {
  for (const total of [60, 123456, 1_000_000_000]) {
    for (let count = 1; count <= 60; count++) {
      const sum = splitInstallments(total, count).reduce((a, b) => a + b, 0);
      assert.equal(sum, total);
    }
  }
});
