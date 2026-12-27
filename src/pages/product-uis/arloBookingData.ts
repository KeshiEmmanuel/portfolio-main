export type ArloBookingData = {
  service: string;
  issue: string;
  details: string;
  name: string;
  email: string;
  phone: string;
  address: string;
};

export const initialArloBookingData: ArloBookingData = {
  service: "Hot water system repair",
  issue: "",
  details: "",
  name: "",
  email: "",
  phone: "",
  address: "",
};

export type ArloBookingDirection = "forward" | "backward";

export type ArloBookingFlow = {
  data: ArloBookingData;
  update: (patch: Partial<ArloBookingData>) => void;
  next: () => void;
  back: () => void;
  skip: () => void;
  submit: () => void;
  /** Index of the widget currently on stage. */
  step: number;
  /** Which way the active transition should travel. */
  direction: ArloBookingDirection;
};
