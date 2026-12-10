import type { ComponentConfig } from "@puckeditor/core";
import {
  alignField,
  JUSTIFY,
  registerHrefOf,
} from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks } from "@/types/landing";

type ButtonProps = LandingBlocks["Button"];

const VARIANTS: Record<ButtonProps["variant"], string> = {
  // Text in the page colour reads well on a dark or a bright accent.
  solid: "bg-(--accent) text-(--page-bg)",
  outline: "border border-current",
};

export function ButtonLink({
  label,
  link,
  url,
  variant,
  align,
  width,
  registerHref,
}: ButtonProps & { registerHref: string }) {
  // Only https links leave the page; anything else opens registration.
  const href =
    link === "url" && url.startsWith("https://") ? url : registerHref;

  return (
    <div className={cn("flex", JUSTIFY[align])}>
      <a
        href={href}
        className={cn(
          "rounded-lg px-5 py-2.5 text-center text-sm font-medium",
          VARIANTS[variant],
          width === "full" && "w-full",
        )}
      >
        {label}
      </a>
    </div>
  );
}

export const registerButton: ButtonProps = {
  label: "Register",
  link: "register",
  url: "",
  variant: "solid",
  align: "left",
  width: "auto",
};

export const Button: ComponentConfig<ButtonProps> = {
  label: "Button",
  fields: {
    label: { type: "text", label: "Label" },
    link: {
      type: "radio",
      label: "Goes to",
      options: [
        { label: "Registration", value: "register" },
        { label: "A website", value: "url" },
      ],
    },
    url: { type: "text", label: "Website (https://…)" },
    variant: {
      type: "radio",
      label: "Style",
      options: [
        { label: "Solid", value: "solid" },
        { label: "Outline", value: "outline" },
      ],
    },
    align: alignField,
    width: {
      type: "radio",
      label: "Width",
      options: [
        { label: "Fit text", value: "auto" },
        { label: "Full", value: "full" },
      ],
    },
  },
  defaultProps: registerButton,
  render: ({ puck, ...props }) => (
    <ButtonLink {...props} registerHref={registerHrefOf(puck)} />
  ),
};
