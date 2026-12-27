export const products = [
  {
    slug: "arlo-booking",
    name: "Arlo Booking",
    description: "Choose a service and continue to booking details.",
    screens: [
      {
        src: "/arlo-booking.png",
        alt: "Arlo's service booking flow with selectable plumbing services",
        className: "portfolio-ui portfolio-ui--booking",
      },
      {
        src: "/arlo-contact-details.png",
        alt: "Arlo's booking contact details form",
        className: "portfolio-ui portfolio-ui--contact",
      },
    ],
  },
  {
    slug: "arlo-sidebar",
    name: "Arlo Sidebar",
    description: "Navigate between the booking workspace and its tools.",
    screens: [
      {
        src: "/arlo-sidebar.png",
        alt: "Arlo's compact booking dashboard navigation",
        className: "portfolio-ui portfolio-ui--sidebar",
      },
    ],
  },
  {
    slug: "arlo-reschedule",
    name: "Arlo Rescheduling Calendar",
    description: "Choose a new appointment date and time, then confirm the change.",
    screens: [
      {
        src: "/arlo-calendar.png",
        alt: "Arlo's appointment calendar and rescheduling controls",
        className: "portfolio-ui portfolio-ui--calendar",
      },
    ],
  },
  {
    slug: "writing-assistant",
    name: "AI Writing Assistant",
    description: "AI-assisted writing and editing workflows.",
    screens: [
      {
        src: "/ai-tool-menu.png",
        alt: "A writing assistant menu with describe, rewrite, visualize, and feedback tools",
        className: "portfolio-ui portfolio-ui--tool-menu",
      },
      {
        src: "/ai-composer.png",
        alt: "A writing assistant prompt composer",
        className: "portfolio-ui portfolio-ui--composer",
      },
      {
        src: "/inline-editor.png",
        alt: "An inline editor flagging a story continuity issue",
        className: "portfolio-ui portfolio-ui--inline-editor",
      },
      {
        src: "/ai-writing-assistant.png",
        alt: "A writing assistant reviewing selected story text",
        className: "portfolio-ui portfolio-ui--writing-assistant",
      },
    ],
  },
  {
    slug: "mailbox-connect",
    name: "Mailbox Connect",
    description: "An email setup flow for connecting a mailbox provider.",
    screens: [
      {
        src: "/mailbox-connect.png",
        alt: "An email setup screen for connecting a mailbox provider",
        className: "portfolio-ui portfolio-ui--mailbox",
      },
    ],
  },
  {
    slug: "exeat-request",
    name: "Exeat Request",
    description: "A chat interface for creating an exeat request.",
    screens: [
      {
        src: "/exeat-request.png",
        alt: "A chat interface for creating an exeat request",
        className: "portfolio-ui portfolio-ui--exeat",
      },
    ],
  },
] as const;

export type Product = (typeof products)[number];
export type ProductScreen = Product["screens"][number];
