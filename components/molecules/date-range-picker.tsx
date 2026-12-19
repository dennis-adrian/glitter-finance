"use client";

import { SegmentedControl } from "@/components/molecules/segmented-control";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ReportRange } from "@/lib/types";

// Short labels so all four fit a 320px phone without horizontal scrolling.
const ranges: { value: ReportRange; label: string }[] = [
  { value: "today", label: "Hoy" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mes" },
  { value: "custom", label: "Rango" },
];

// iOS Safari sizes a native date field to the widest date it could show,
// whatever width it is given, which pushed the pair wider than the screen.
// Without the native appearance it takes its column's width like any input.
// Its display stays the browser's own (a centering flex box), and the value,
// which iOS centers, is put back on the left.
const dateInputClass =
  "h-11 max-w-full min-w-0 appearance-none rounded-xl [&::-webkit-date-and-time-value]:text-left";

type DateRangePickerProps = {
  range: ReportRange;
  customStart: string;
  customEnd: string;
  error?: string | null;
  setRange: (range: ReportRange) => void;
  setCustomStart: (value: string) => void;
  setCustomEnd: (value: string) => void;
};

export function DateRangePicker({
  range,
  customStart,
  customEnd,
  error,
  setRange,
  setCustomStart,
  setCustomEnd,
}: DateRangePickerProps) {
  return (
    <>
      <SegmentedControl<ReportRange>
        aria-label="Período"
        size="sm"
        className="mb-4 md:max-w-md"
        options={ranges}
        value={range}
        onChange={setRange}
      />

      {range === "custom" ? (
        <div className="mb-4">
          <div className="grid grid-cols-2 gap-2.5">
            <Label className="grid min-w-0 gap-1.5 text-xs font-bold text-muted-foreground">
              Desde
              <Input
                type="date"
                value={customStart}
                onChange={(event) => setCustomStart(event.target.value)}
                className={dateInputClass}
              />
            </Label>
            <Label className="grid min-w-0 gap-1.5 text-xs font-bold text-muted-foreground">
              Hasta
              <Input
                type="date"
                value={customEnd}
                onChange={(event) => setCustomEnd(event.target.value)}
                className={dateInputClass}
              />
            </Label>
          </div>
          {error ? (
            <p className="mt-2 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
