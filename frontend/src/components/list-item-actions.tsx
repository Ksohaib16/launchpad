import { ArrowDownIcon, ArrowUpIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ListItemActionsProps {
  index: number;
  count: number;
  removeLabel: string;
  // False keeps the last item, for lists that can't be empty.
  removable?: boolean;
  onMove: (to: number) => void;
  onRemove: () => void;
}

// Move up, move down and remove buttons for one item in an editable list.
export function ListItemActions({
  index,
  count,
  removeLabel,
  removable = true,
  onMove,
  onRemove,
}: ListItemActionsProps) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Move up"
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
      >
        <ArrowUpIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Move down"
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
      >
        <ArrowDownIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={removeLabel}
        disabled={!removable}
        onClick={onRemove}
      >
        <Trash2Icon />
      </Button>
    </>
  );
}
