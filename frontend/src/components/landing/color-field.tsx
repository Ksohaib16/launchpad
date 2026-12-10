"use client";

import { FieldLabel, type CustomField } from "@puckeditor/core";
import { Button } from "@/components/ui/button";

// A Puck custom field with the browser's own colour picker. An optional colour
// can be cleared, which saves "" (no colour).
export function colorField(
  label: string,
  optional = false,
): CustomField<string> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange }) => (
      <FieldLabel label={label} el="div">
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label={label}
            value={value || "#ffffff"}
            onChange={(event) => onChange(event.target.value)}
            className="h-9 w-14 cursor-pointer rounded-md border bg-transparent p-1"
          />
          <span className="font-mono text-xs text-muted-foreground">
            {value || "None"}
          </span>
          {optional && value && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={() => onChange("")}
            >
              Clear
            </Button>
          )}
        </div>
      </FieldLabel>
    ),
  };
}
