import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type Choice = { id: string; label: string };

export default function ChoiceMenu({ id, label, value, options, onChange }: {
  id?: string;
  label: string;
  value: string;
  options: Choice[];
  onChange: (value: string) => void;
}) {
  const current = options.find(option => option.id === value)?.label ?? label;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button id={id} type="button" aria-label={current === label ? label : label + ", " + current}
          className="group flex min-h-12 w-full min-w-0 items-center justify-between gap-2 border border-foreground/20 bg-background/40 px-3 text-left text-base text-foreground transition-colors hover:border-foreground/60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-foreground data-[state=open]:border-foreground/60 sm:text-sm">
          <span className="truncate">{current}</span>
          <ChevronDown aria-hidden="true" size={16} strokeWidth={1.5} className="shrink-0 motion-safe:transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label={label} align="start" sideOffset={5} collisionPadding={12}
        className="w-[max(13rem,var(--radix-dropdown-menu-trigger-width))] max-w-[calc(100vw-24px)] max-h-[min(22rem,var(--radix-dropdown-menu-content-available-height))] overflow-y-auto overscroll-contain">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map(option => (
            <DropdownMenuRadioItem key={option.id} value={option.id}
              className="min-h-11 cursor-pointer rounded-none pr-3 focus:bg-foreground/10 focus:text-foreground data-[state=checked]:font-semibold">
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
