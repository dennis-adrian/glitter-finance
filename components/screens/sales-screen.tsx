"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Info, ReceiptText } from "lucide-react";
import { ScreenHeader } from "@/components/molecules/screen-header";
import { SaleDetailScreen } from "@/components/screens/sale-detail-screen";
import { Screen } from "@/components/templates/screen";
import { DateRangePicker } from "@/components/molecules/date-range-picker";
import { EmptyState } from "@/components/molecules/empty-state";
import { SaleActionDialog } from "@/components/molecules/sale-action-dialog";
import { SaleRow } from "@/components/molecules/sale-row";
import {
  SellerFilter,
  type SellerFilterProps,
} from "@/components/molecules/seller-filter";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { formatBs } from "@/lib/money";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/hooks/use-media-query";
import { countLabel } from "@/lib/plural";
import {
  computeMetrics,
  computeSellerTotal,
  indexSales,
  salesCreditedTo,
  salesCreditedToAny,
  type UserTotal,
} from "@/lib/sales";
import type { ScrollMemory } from "@/lib/scroll-memory";
import type { Sale } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import {
  salesRangeKey,
  useListPage,
  useSalesInRange,
  type SalesRangeState,
} from "@/lib/use-sales-range";
import { cn } from "@/lib/utils";
import {
  canRefundSale,
  canVoidSale,
  saleActionBlockedMessage,
  saleStatusLabel,
  type SaleAction,
} from "@/components/screens/sale-detail-screen.helpers";
import {
  firstSalesByDay,
  groupSalesByDay,
} from "@/components/screens/sales-screen.helpers";

export type SalesScreenSeller = {
  userId: string;
  /** The title when the range has no row for them; else the row's name. */
  name: string;
  back: () => void;
};

type SalesScreenProps = {
  sales: Sale[];
  /**
   * The range, shared with Reports and a seller's sales, and the Sales
   * list's page. GlitterPosApp keeps them, and `scrollMemory`, while Sales
   * is closed, so coming back returns to the same rows at the same position.
   */
  rangeState: SalesRangeState;
  scrollMemory: ScrollMemory;
  /** Sale shown in the detail pane (desktop) or full screen (phones). */
  selectedSaleId: string | null;
  openSale: (saleId: string) => void;
  closeSale: () => void;
  voidSale: (saleId: string) => Promise<boolean>;
  refundSale: (saleId: string, reason?: string) => Promise<boolean>;
  /**
   * Set on a seller's sales (Reportes › Por vendedor): only the records that
   * seller's row counts, on their own page, with a back button and the
   * seller's card instead of Ingresos. Absent on Ventas.
   */
  seller?: SalesScreenSeller;
  /**
   * The sellers Ventas shows, shared with Reportes and saved on the device.
   * A seller's sales (`seller`) ignore it.
   */
  sellerFilter?: SellerFilterProps;
};

/**
 * A seller's figures for the range: their Por vendedor row, in the same
 * words, with the refunds and voided sales the list shows.
 */
function SellerIncomeCard({
  total,
  refundCount,
  voidedCount,
}: {
  total: UserTotal;
  refundCount: number;
  voidedCount: number;
}) {
  return (
    <section className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <h2 className="text-sm text-muted-foreground">Ingreso neto</h2>
      <strong className="mt-1 block text-3xl font-bold text-primary tabular-nums">
        {formatBs(total.total, true)}
      </strong>
      <dl
        aria-label={`Ingreso neto de ${total.userName} por método de pago`}
        className="mt-3 grid grid-cols-2 divide-x divide-border"
      >
        {total.paymentTotals.map((payment, index) => (
          <div
            key={payment.paymentMethod}
            className={cn("min-w-0", index === 0 ? "pr-3" : "pl-3")}
          >
            <dt className="text-sm text-muted-foreground">{payment.label}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums">
              {formatBs(payment.total, true)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-muted-foreground">
        {countLabel(total.transactionCount, "venta", "ventas")}
        {refundCount
          ? ` · ${countLabel(refundCount, "reembolso", "reembolsos")}`
          : ""}
        {voidedCount
          ? ` · ${countLabel(voidedCount, "anulada", "anuladas")}`
          : ""}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        Incluye los reembolsos de sus ventas, aunque los haya registrado otra
        persona.
      </p>
    </section>
  );
}

function IncomeInfoDrawer() {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger
        type="button"
        className="-my-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label="Información sobre ingresos"
      >
        <Info className="size-[17px]" />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Bruto y neto</DrawerTitle>
          <DrawerDescription>
            Dos formas de entender los ingresos de tus ventas.
          </DrawerDescription>
        </DrawerHeader>
        <div className="grid gap-4 p-4">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center rounded-2xl bg-secondary/60 p-3 text-center">
            <div>
              <span className="block text-xs text-muted-foreground">Bruto</span>
              <strong className="text-base tabular-nums">100 Bs</strong>
            </div>
            <span className="text-sm text-muted-foreground">−10 Bs</span>
            <div>
              <span className="block text-xs text-muted-foreground">Neto</span>
              <strong className="text-base text-primary tabular-nums">
                90 Bs
              </strong>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            La diferencia son los descuentos por producto o por venta.
          </p>
          <p className="text-sm text-muted-foreground">
            Los costos de productos no se descuentan aquí: afectan la ganancia
            en Reportes. Los reembolsos restan de ambos importes y las ventas
            anuladas no cuentan.
          </p>
        </div>
        <DrawerFooter>
          <DrawerClose className="inline-flex h-11 items-center justify-center rounded-4xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklch,var(--primary),var(--foreground)_8%)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            Entendido
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export function SalesScreen({
  sales,
  rangeState,
  scrollMemory,
  selectedSaleId,
  openSale,
  closeSale,
  voidSale,
  refundSale,
  seller,
  sellerFilter,
}: SalesScreenProps) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const listScrollRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useNow();
  const [action, setAction] = useState<{
    sale: Sale;
    type: SaleAction;
  } | null>(null);

  // Everything below is derived once per change of the sales, the range or
  // the page, not on every render or tick of `now`: the rows look sales up
  // in the index instead of scanning the whole list for each row.
  // The index covers every sale, the seller's or not, in the range or not:
  // the void and refund checks and "Reembolsada" look records up in it.
  const saleIndex = useMemo(() => indexSales(sales), [sales]);
  const { error: rangeError, sales: rangeSales } = useSalesInRange(
    sales,
    rangeState,
    now
  );
  const sellerId = seller?.userId ?? null;
  const sellerName = seller?.name ?? "";
  const filteredSellers = seller ? null : (sellerFilter?.selected ?? null);
  const salesInRange = useMemo(
    () =>
      sellerId !== null
        ? salesCreditedTo(rangeSales, sellerId)
        : filteredSellers
          ? salesCreditedToAny(rangeSales, filteredSellers)
          : rangeSales,
    [rangeSales, sellerId, filteredSellers]
  );
  const metrics = useMemo(() => computeMetrics(salesInRange), [salesInRange]);
  const sellerSummary = useMemo(
    () =>
      sellerId === null
        ? null
        : {
            total: computeSellerTotal(salesInRange, sellerId, sellerName),
            voidedCount: salesInRange.filter((sale) => sale.status === "voided")
              .length,
          },
    [salesInRange, sellerId, sellerName]
  );
  const dayGroups = useMemo(
    () => groupSalesByDay(salesInRange),
    [salesInRange]
  );
  // A seller's list pages on its own, so it never grows the Sales list.
  const sellerPage = useListPage(salesRangeKey(rangeState));
  const visibleCount = seller ? sellerPage.length : rangeState.salesListLength;
  const showMore = seller ? sellerPage.showMore : rangeState.showMoreSales;
  const title = sellerSummary ? sellerSummary.total.userName : "Ventas";
  const groups = useMemo(
    () => firstSalesByDay(dayGroups, visibleCount),
    [dayGroups, visibleCount]
  );

  // Phones hide the list while a sale is open, which loses its scroll
  // position, so it is saved on open and put back once the list shows again
  // (or the next time Sales mounts), before it is painted.
  const listHidden = selectedSaleId !== null && !isDesktop;
  useLayoutEffect(() => {
    if (listHidden) return;
    const top = scrollMemory.take();
    if (top != null && listScrollRef.current) {
      listScrollRef.current.scrollTop = top;
    }
  }, [listHidden, scrollMemory]);

  // A refusal is thrown, so the dialog shows why instead of a generic
  // failure; the rows re-check the void window too.
  async function confirmAction(reason?: string) {
    if (!action) return false;
    const checkedAt = Date.now();
    const blocked = saleActionBlockedMessage(
      action.type,
      action.sale,
      saleIndex,
      checkedAt
    );
    if (blocked) {
      setNow(checkedAt);
      throw new Error(blocked);
    }
    return action.type === "void"
      ? voidSale(action.sale.id)
      : refundSale(action.sale.id, reason);
  }

  function handleOpenSale(saleId: string) {
    if (!isDesktop) {
      scrollMemory.save(listScrollRef.current?.scrollTop ?? 0);
    }
    openSale(saleId);
  }

  function requestVoid(selectedSale: Sale) {
    const checkedAt = Date.now();
    if (!canVoidSale(selectedSale, saleIndex, checkedAt)) {
      setNow(checkedAt);
      return;
    }
    setAction({ sale: selectedSale, type: "void" });
  }

  return (
    // Desktop: list and detail side by side. Phones/tablets: the detail
    // replaces the list (the list column hides while a sale is open).
    <div className="flex h-full min-h-0">
      <Screen
        width="medium"
        className={cn(
          "min-w-0 flex-1 lg:w-[30rem] lg:flex-none lg:border-r lg:border-border xl:w-[34rem]",
          selectedSaleId && "hidden lg:flex"
        )}
        header={<ScreenHeader title={title} onBack={seller?.back} />}
        scrollRef={listScrollRef}
        aria-label={seller ? `Ventas de ${title}` : undefined}
      >
        <DateRangePicker
          range={rangeState.range}
          customStart={rangeState.customStart}
          customEnd={rangeState.customEnd}
          error={rangeState.range === "custom" ? rangeError : null}
          setRange={rangeState.setRange}
          setCustomStart={rangeState.setCustomStart}
          setCustomEnd={rangeState.setCustomEnd}
        />
        {!seller && sellerFilter ? <SellerFilter {...sellerFilter} /> : null}

        {sellerSummary ? (
          <SellerIncomeCard
            total={sellerSummary.total}
            refundCount={metrics.refundCount}
            voidedCount={sellerSummary.voidedCount}
          />
        ) : (
          <section className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
            <div className="mb-1 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight">Ingresos</h2>
              <IncomeInfoDrawer />
            </div>
            <div className="grid grid-cols-2 divide-x divide-border">
              <div className="min-w-0 pr-3">
                <span className="text-sm text-muted-foreground">Bruto</span>
                <strong className="mt-1 block text-xl font-bold tabular-nums">
                  {formatBs(metrics.grossCents, true)}
                </strong>
              </div>
              <div className="min-w-0 pl-3">
                <span className="text-sm text-muted-foreground">Neto</span>
                <strong className="mt-1 block text-xl font-bold text-primary tabular-nums">
                  {formatBs(metrics.netRevenueCents, true)}
                </strong>
              </div>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {countLabel(metrics.transactionCount, "venta", "ventas")}
              {metrics.refundCount
                ? ` · ${countLabel(metrics.refundCount, "reembolso", "reembolsos")}`
                : ""}
            </p>
          </section>
        )}

        {rangeError ? (
          <EmptyState
            icon={<ReceiptText size={46} />}
            title="Revisá el rango"
            body={rangeError}
          />
        ) : groups.length ? (
          <div className="grid gap-4">
            {groups.map((group) => (
              <section
                key={group.key}
                className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
              >
                <div className="mb-1 flex items-baseline justify-between gap-3 border-b border-border pb-2.5">
                  <h2 className="text-sm font-bold">{group.label}</h2>
                  <span className="text-sm font-semibold tabular-nums text-muted-foreground">
                    {formatBs(group.netCents, true)}
                  </span>
                </div>
                {group.sales.map((sale) => (
                  <SaleRow
                    key={sale.id}
                    sale={sale}
                    canVoid={canVoidSale(sale, saleIndex, now)}
                    canRefund={canRefundSale(sale, saleIndex)}
                    statusLabel={saleStatusLabel(sale, saleIndex)}
                    openSale={handleOpenSale}
                    selected={sale.id === selectedSaleId}
                    sellerId={seller?.userId}
                    requestVoid={requestVoid}
                    requestRefund={(selectedSale) =>
                      setAction({ sale: selectedSale, type: "refund" })
                    }
                  />
                ))}
              </section>
            ))}

            {visibleCount < salesInRange.length ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={showMore}
              >
                Ver más ventas
              </Button>
            ) : null}
          </div>
        ) : (
          <EmptyState
            icon={<ReceiptText size={46} />}
            title="No hay ventas en este rango"
            body={
              seller
                ? "Probá con otras fechas."
                : filteredSellers
                  ? "Probá con otras fechas o con otros vendedores."
                  : "Probá con otras fechas o registrá una venta desde Vender."
            }
          />
        )}

        <SaleActionDialog
          key={action ? `${action.sale.id}-${action.type}` : "none"}
          sale={action?.sale ?? null}
          action={action?.type ?? null}
          onClose={() => setAction(null)}
          onConfirm={confirmAction}
        />
      </Screen>

      {selectedSaleId ? (
        <SaleDetailScreen
          key={selectedSaleId}
          sale={saleIndex.byId.get(selectedSaleId) ?? null}
          saleIndex={saleIndex}
          back={closeSale}
          voidSale={voidSale}
          refundSale={refundSale}
          variant={isDesktop ? "pane" : "screen"}
          className="min-w-0 flex-1"
        />
      ) : (
        <div className="hidden min-w-0 flex-1 place-content-center justify-items-center gap-3 p-8 text-center lg:grid">
          <span className="grid size-16 place-items-center rounded-full bg-muted text-muted-foreground">
            <ReceiptText className="size-7" aria-hidden />
          </span>
          <p className="font-semibold">Seleccioná una venta</p>
          <p className="max-w-64 text-sm text-muted-foreground">
            El detalle, los totales y las acciones aparecen acá.
          </p>
        </div>
      )}
    </div>
  );
}
