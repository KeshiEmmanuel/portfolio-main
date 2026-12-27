import type { ComponentType } from "react";
import { ArloCalendarScreen } from "./ArloScreens";
import {
  ArloBookingScreen,
} from "./ArloBookingWidgets";
import { ArloWorkspaceSidebar } from "./ArloWidgets";
import { ExeatRequestScreen } from "./ExeatRequestScreen";
import { MailboxConnectScreen } from "./MailboxConnectScreen";

export type ProductScreenSpec = {
  key: string;
  label: string;
  /** Optional Steps-panel label when the screen is not a numbered form step. */
  stepLabel?: string;
  width: number;
  height: number;
  /** The root element is the designed widget itself (keep its border, radius and padding). */
  keepRoot?: boolean;
  Component: ComponentType;
};

export const productScreenSpecs: Record<string, ProductScreenSpec[]> = {
  "arlo-booking": [
    {
      key: "booking",
      label: "Arlo booking service selection",
      width: 480,
      height: 691,
      keepRoot: true,
      Component: ArloBookingScreen,
    },
    {
      key: "extras",
      label: "Arlo booking additional details",
      width: 480,
      height: 478,
      keepRoot: true,
      Component: ArloBookingScreen,
    },
    {
      key: "contact",
      label: "Arlo booking contact details",
      width: 480,
      height: 704,
      keepRoot: true,
      Component: ArloBookingScreen,
    },
    {
      key: "success",
      label: "Arlo booking success confirmation",
      stepLabel: "Success",
      width: 480,
      height: 147,
      keepRoot: true,
      Component: ArloBookingScreen,
    },
  ],
  "arlo-sidebar": [
    {
      key: "sidebar",
      label: "Arlo booking workspace sidebar",
      width: 324,
      height: 926,
      keepRoot: true,
      Component: ArloWorkspaceSidebar,
    },
  ],
  "arlo-reschedule": [
    {
      key: "calendar",
      label: "Arlo rescheduling calendar",
      width: 443,
      height: 445,
      keepRoot: true,
      Component: ArloCalendarScreen,
    },
  ],
  "mailbox-connect": [
    {
      key: "mailbox",
      label: "Mailbox provider connection screen",
      width: 443,
      height: 408,
      Component: MailboxConnectScreen,
    },
  ],
  "exeat-request": [
    {
      key: "exeat",
      label: "Exeat request chat screen",
      width: 443,
      height: 408,
      Component: ExeatRequestScreen,
    },
  ],
};
