import type { ComponentConfig } from "@puckeditor/core";
import { MailIcon, PhoneIcon, UserIcon } from "lucide-react";
import { Detail } from "@/components/landing/blocks/event-info";
import {
  ALIGN_ITEMS,
  alignField,
  eventOf,
} from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks } from "@/types/landing";

export const ContactInfo: ComponentConfig<LandingBlocks["ContactInfo"]> = {
  label: "Contact details",
  fields: { align: alignField },
  defaultProps: { align: "left" },
  render: ({ puck, align }) => {
    const event = eventOf(puck);
    return (
      <ul className={cn("flex flex-col gap-2 text-sm", ALIGN_ITEMS[align])}>
        <Detail icon={UserIcon}>{event.organizerName}</Detail>
        <Detail icon={MailIcon}>{event.contactEmail}</Detail>
        <Detail icon={PhoneIcon}>{event.contactPhone}</Detail>
      </ul>
    );
  },
};
