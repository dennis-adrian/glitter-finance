import assert from "node:assert/strict";
import test from "node:test";
import {
  computeMetrics,
  computeUserTotals,
  salesCreditedToAny,
  sellerOptions,
} from "@/lib/sales";
import {
  activeSellerIds,
  currentSellerFilter,
  parseSellerFilter,
  resetSellerFilter,
  saveSellerFilter,
  SELLER_FILTER_KEY,
  toggleSeller,
} from "@/lib/seller-filter";
import type { Sale } from "@/lib/types";

function sale(
  id: string,
  userId: string,
  cents: number,
  extra: Partial<Sale> = {}
): Sale {
  return {
    id,
    tenantId: "t",
    userId,
    userName: `Nombre ${userId}`,
    createdAt: "2026-12-19T15:00:00.000Z",
    paymentMethod: "cash",
    saleDiscountCents: 0,
    status: "completed",
    lines: [
      {
        id: `${id}-line`,
        productId: "p",
        productName: "Producto",
        category: "Prints",
        quantity: 1,
        unitPriceCents: cents,
        unitCostCents: null,
        lineDiscountCents: 0,
        lineTotalCents: cents,
      },
    ],
    ...extra,
  };
}

const sales = [
  sale("a1", "ana", 1000),
  sale("b1", "beto", 2000),
  sale("c1", "caro", 4000),
  // Beto records the refund of Ana's sale: it stays Ana's.
  sale("a1-refund", "beto", -1000, {
    refundOfSaleId: "a1",
    refundOfSaleUserId: "ana",
    refundOfSaleUserName: "Nombre ana",
  }),
];

test("several sellers' records add up to their Por vendedor rows", () => {
  const kept = salesCreditedToAny(sales, new Set(["ana", "caro"]));
  assert.deepEqual(
    kept.map((item) => item.id),
    ["a1", "c1", "a1-refund"]
  );
  const rows = computeUserTotals(sales).filter((row) =>
    ["ana", "caro"].includes(row.userId)
  );
  assert.equal(
    computeMetrics(kept).netRevenueCents,
    rows.reduce((total, row) => total + row.total, 0)
  );
  assert.deepEqual(computeUserTotals(kept), rows);
});

test("the filter offers members by current name, then former sellers", () => {
  const options = sellerOptions(
    [
      { userId: "beto", displayName: "Stand 2" },
      { userId: "dani", displayName: "Dani" },
    ],
    [
      ...sales,
      sale("c0", "caro", 500, {
        userName: "Caro vieja",
        createdAt: "2026-12-01T15:00:00.000Z",
      }),
    ]
  );
  assert.deepEqual(options, [
    { userId: "dani", name: "Dani" },
    { userId: "ana", name: "Nombre ana" },
    { userId: "caro", name: "Nombre caro" },
    { userId: "beto", name: "Stand 2" },
  ]);
});

test("toggling adds and removes a seller", () => {
  assert.deepEqual(toggleSeller([], "ana"), ["ana"]);
  assert.deepEqual(toggleSeller(["ana"], "beto"), ["ana", "beto"]);
  assert.deepEqual(toggleSeller(["ana", "beto"], "ana"), ["beto"]);
});

test("a chosen seller the filter no longer offers is skipped", () => {
  const options = [{ userId: "ana" }, { userId: "beto" }];
  assert.equal(activeSellerIds([], options), null);
  assert.deepEqual(activeSellerIds(["ana", "gone"], options), new Set(["ana"]));
  assert.equal(activeSellerIds(["gone"], options), null);
});

test("the saved choice is read back for its puesto only", () => {
  const values = new Map<string, string>();
  const previousWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key),
    },
  };
  try {
    saveSellerFilter("tenant-a", ["ana", "beto"]);
    const raw = values.get(SELLER_FILTER_KEY) ?? null;
    assert.deepEqual(parseSellerFilter(raw, "tenant-a"), ["ana", "beto"]);
    assert.deepEqual(parseSellerFilter(raw, "tenant-b"), []);
    assert.deepEqual(parseSellerFilter(raw, null), []);

    // Choosing everyone again leaves nothing saved.
    saveSellerFilter("tenant-a", []);
    assert.equal(values.has(SELLER_FILTER_KEY), false);
  } finally {
    (globalThis as { window?: unknown }).window = previousWindow;
  }
});

test("an unreadable saved choice counts as no filter", () => {
  assert.deepEqual(parseSellerFilter("{not json", "tenant-a"), []);
  assert.deepEqual(
    parseSellerFilter('{"tenantId":"tenant-a"}', "tenant-a"),
    []
  );
  assert.deepEqual(
    parseSellerFilter(
      '{"tenantId":"tenant-a","sellerIds":["ana",3,"","ana"]}',
      "tenant-a"
    ),
    ["ana"]
  );
});

// Last: once storage fails, the module stops reading it for good.
test("a teardown drops a choice that blocked storage kept in memory", () => {
  const previousWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: () => null,
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {},
    },
  };
  const warn = console.warn;
  console.warn = () => {};
  try {
    saveSellerFilter("tenant-a", ["ana"]);
    assert.deepEqual(currentSellerFilter("tenant-a"), ["ana"]);

    resetSellerFilter();
    assert.deepEqual(currentSellerFilter("tenant-a"), []);
  } finally {
    console.warn = warn;
    (globalThis as { window?: unknown }).window = previousWindow;
  }
});
