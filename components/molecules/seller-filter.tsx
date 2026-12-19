import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SellerOption } from "@/lib/sales";

export type SellerFilterProps = {
  options: SellerOption[];
  /** The sellers shown; null for everyone. */
  selected: ReadonlySet<string> | null;
  toggle: (userId: string) => void;
  clear: () => void;
};

/**
 * One chip per seller under the period: tapping one shows only their sales,
 * tapping more adds them, and "Todos" goes back to everyone. Hidden while
 * there is only one seller to choose.
 */
export function SellerFilter({
  options,
  selected,
  toggle,
  clear,
}: SellerFilterProps) {
  if (options.length < 2) return null;
  return (
    <div
      role="group"
      aria-label="Vendedores"
      className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 py-1 [-ms-overflow-style:none] [scrollbar-width:none] md:-mx-6 md:px-6 lg:-mx-8 lg:px-8 [&::-webkit-scrollbar]:hidden"
    >
      <Button
        type="button"
        size="sm"
        variant={selected ? "outline" : "default"}
        aria-pressed={!selected}
        className="shrink-0 rounded-full px-4"
        onClick={clear}
      >
        <Users aria-hidden />
        Todos
      </Button>
      {options.map((option) => {
        const pressed = selected?.has(option.userId) ?? false;
        return (
          <Button
            key={option.userId}
            type="button"
            size="sm"
            variant={pressed ? "default" : "outline"}
            aria-pressed={pressed}
            className="shrink-0 rounded-full px-4"
            onClick={() => toggle(option.userId)}
          >
            {option.name}
          </Button>
        );
      })}
    </div>
  );
}
