import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
import {
  initialArloBookingData,
  type ArloBookingData,
  type ArloBookingDirection,
  type ArloBookingFlow,
} from "./arloBookingData";

// Widgets 1-4 exported from the "Arlo Page" in Paper (inline CSS values),
// made interactive: real fields, selectable service cards, working
// Back / Skip / Next / Go back / Submit actions and the inline Success widget.
// They share one persistent card whose height morphs between steps.

const noop = () => undefined;

const ArloBookingContext = createContext<ArloBookingFlow>({
  data: initialArloBookingData,
  update: noop,
  next: noop,
  back: noop,
  skip: noop,
  submit: noop,
  step: 0,
  direction: "forward",
});

export const ArloBookingProvider = ({
  value,
  children,
}: {
  value: ArloBookingFlow;
  children: ReactNode;
}) => (
  <ArloBookingContext.Provider value={value}>
    {children}
  </ArloBookingContext.Provider>
);

// Two columns of two cards (matches the Paper widget: 2 x 150px + 12px gap).
// Column widths are equal because each column stretches inside the wrapped
// column container.
const SERVICE_COLUMNS = [
  [
    {
      label: "Blocked drain",
      padding: "16px",
      lineHeight: "24px",
      width: "max-content",
    },
    {
      label: "Hot water system repair",
      padding: "10px",
      lineHeight: "20px",
      width: "131px",
    },
  ],
  [
    {
      label: "Gas leak",
      padding: "16px",
      lineHeight: "24px",
      width: "max-content",
    },
    {
      label: "Request a Quote",
      padding: "10px",
      lineHeight: "20px",
      width: "131px",
    },
  ],
] as const;

const ServiceCheck = () => (
  <div
    aria-hidden="true"
    style={{
      height: "24px",
      left: 174,
      overflow: "clip",
      position: "absolute",
      top: 117,
      width: "24px",
    }}
  >
    <svg
      viewBox="0 0 22 22"
      width="22"
      height="22"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        width: "91.6667%",
        height: "91.6667%",
        left: "4.16667%",
        top: "4.16667%",
        display: "inline-block",
        overflow: "visible",
        position: "absolute",
      }}
    >
      <path
        d="M11.000 0.000C4.925 0.000 0.000 4.925 0.000 11.000C0.000 17.075 4.925 22.000 11.000 22.000C17.075 22.000 22.000 17.075 22.000 11.000C22.000 4.925 17.075 0.000 11.000 0.000ZM15.768 9.140C15.856 9.040 15.923 8.923 15.965 8.796C16.007 8.670 16.023 8.536 16.012 8.403C16.002 8.270 15.965 8.141 15.904 8.022C15.842 7.904 15.758 7.799 15.656 7.713C15.553 7.628 15.435 7.564 15.307 7.525C15.180 7.486 15.046 7.473 14.913 7.487C14.780 7.500 14.652 7.541 14.535 7.605C14.418 7.669 14.315 7.756 14.232 7.860C14.232 7.860 9.932 13.019 9.932 13.019C9.932 13.019 7.707 10.793 7.707 10.793C7.518 10.611 7.266 10.510 7.004 10.512C6.741 10.515 6.491 10.620 6.305 10.805C6.120 10.991 6.015 11.241 6.012 11.504C6.010 11.766 6.111 12.018 6.293 12.207C6.293 12.207 9.293 15.207 9.293 15.207C9.391 15.305 9.509 15.382 9.638 15.432C9.768 15.482 9.906 15.505 10.045 15.499C10.184 15.492 10.320 15.457 10.444 15.395C10.569 15.334 10.679 15.247 10.768 15.140C10.768 15.140 15.768 9.140 15.768 9.140Z"
        fillRule="evenodd"
        fill="#1E532F"
      />
    </svg>
  </div>
);

const progressTrackStyle: CSSProperties = {
  alignItems: "center",
  alignSelf: "stretch",
  backgroundColor: "#F1F0F2",
  borderColor: "#DCD9DE",
  borderStyle: "solid",
  borderWidth: "0.5px",
  boxSizing: "border-box",
  display: "flex",
  gap: "4px",
  minWidth: "0px",
  overflow: "clip",
};

const progressSegmentStyle: CSSProperties = {
  boxSizing: "border-box",
  flexBasis: "129.5px",
  flexGrow: 1,
  height: "8px",
  minWidth: "0px",
  overflow: "clip",
};

// Keeps each step's layout identical to the Paper export while the single
// persistent progress bar is drawn over this slot in the card.
const ProgressSlot = () => (
  <div
    aria-hidden="true"
    data-progress-slot=""
    style={{ ...progressTrackStyle, visibility: "hidden" }}
  >
    <div style={progressSegmentStyle} />
    <div style={progressSegmentStyle} />
    <div style={progressSegmentStyle} />
  </div>
);

export const ArloBookingStep1 = () => {
  const { data, update, next } = useContext(ArloBookingContext);

  return (
    <div
      style={{
        alignItems: "start",
        alignSelf: "stretch",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        fontSize: "12px",
        gap: 36,
        lineHeight: "16px",
        paddingBottom: "24px",
        paddingInline: "24px",
        paddingTop: "28px",
        width: "100%",
      }}
    >
      <div
        style={{
          alignItems: "start",
          alignSelf: "stretch",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            gap: "10px",
            height: "37px",
            minWidth: "0px",
            overflow: "clip",
          }}
        >
          <div
            style={{
              boxSizing: "border-box",
              color: "#000000",
              fontFamily: '"Onest", system-ui',
              fontSize: "30px",
              fontWeight: 500,
              letterSpacing: "-0.02em",
              lineHeight: "32px",
              width: "463px",
            }}
          >
            Hi, How can we help you?
          </div>
        </div>
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            justifyContent: "center",
            minWidth: "0px",
            overflow: "clip",
          }}
        >
          <div
            style={{
              boxSizing: "border-box",
              color: "#716F73",
              fontFamily: '"Instrument Sans", system-ui',
              fontSize: "var(--font-h4)",
              lineHeight: "24px",
              width: "320px",
            }}
          >
            Tell us what's happening and we'll help you book a service.
          </div>
        </div>
      </div>
      <ProgressSlot />
      <div
        style={{
          alignItems: "start",
          alignSelf: "stretch",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "36px",
          minWidth: "0px",
        }}
      >
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            flexWrap: "wrap",
            gap: "12px",
            height: "312px",
            minWidth: "0px",
          }}
        >
          {SERVICE_COLUMNS.map((column, columnIndex) => (
            <div
              key={columnIndex}
              style={{
                alignItems: "start",
                alignSelf: "stretch",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {column.map((card) => {
                const selected = data.service === card.label;

                return (
                  <button
                    key={card.label}
                    type="button"
                    className={`arlo-service-card${
                      selected ? " is-selected" : ""
                    }`}
                    aria-pressed={selected}
                    onClick={() => update({ service: card.label })}
                    style={{
                      alignItems: "start",
                      alignSelf: "stretch",
                      borderRadius: "8px",
                      borderStyle: "solid",
                      borderWidth: "1px",
                      boxSizing: "border-box",
                      display: "flex",
                      flexDirection: "column",
                      flexShrink: 0,
                      gap: "10px",
                      height: "150px",
                      overflow: "clip",
                      padding: card.padding,
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        boxSizing: "border-box",
                        color: "#262526",
                        fontFamily: '"Onest", system-ui',
                        fontSize: "18px",
                        fontWeight: 500,
                        lineHeight: card.lineHeight,
                        width: card.width,
                      }}
                    >
                      {card.label}
                    </div>
                    {selected && <ServiceCheck />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          alignItems: "start",
          alignSelf: "stretch",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          minWidth: "0px",
        }}
      >
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexShrink: 0,
            gap: "12px",
            height: "48px",
            minWidth: "0px",
          }}
        >
          <input
            type="text"
            className="arlo-field arlo-field--issue"
            style={{
              alignSelf: "stretch",
              flexBasis: "531px",
              flexGrow: 1,
              minWidth: "0px",
            }}
            placeholder="Describe your issue"
            aria-label="Describe your issue"
            value={data.issue}
            onChange={(event) => update({ issue: event.target.value })}
          />
        </div>
        <div
          style={{
            alignItems: "end",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            justifyContent: "space-between",
            minWidth: "0px",
          }}
        >
          <div
            style={{
              boxSizing: "border-box",
              color: "#716F73",
              fontFamily: '"Instrument Sans", system-ui',
              fontSize: "32px",
              lineHeight: "36px",
              minWidth: "max-content",
              width: "max-content",
            }}
          >
            1/3
          </div>
          <button
            type="button"
            className="arlo-btn arlo-btn--primary"
            onClick={next}
          >
            <div
              style={{
                alignItems: "center",
                boxSizing: "border-box",
                display: "flex",
                gap: "10px",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  boxSizing: "border-box",
                  color: "#262526",
                  fontFamily: '"Onest", system-ui',
                  fontSize: "24px",
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                  lineHeight: "32px",
                  minWidth: "max-content",
                  width: "max-content",
                }}
              >
                Next
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export const ArloBookingExtras = () => {
  const { data, update, next, skip, back } = useContext(ArloBookingContext);

  return (
    <div
      style={{
        alignItems: "start",
        alignSelf: "stretch",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        gap: 36,
        paddingBottom: "24px",
        paddingInline: "24px",
        paddingTop: "28px",
        width: "100%",
      }}
    >
      <div
        style={{
          alignItems: "start",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 6,
          width: "401px",
        }}
      >
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            minWidth: "0px",
            overflow: "clip",
          }}
        >
          <div
            style={{
              boxSizing: "border-box",
              color: "#000000",
              fontFamily: '"Onest", system-ui',
              fontSize: "30px",
              fontWeight: 500,
              letterSpacing: "-0.02em",
              lineHeight: "34px",
              minWidth: "0px",
              width: "303px",
            }}
          >
            Do you want to add anything else?
          </div>
        </div>
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            justifyContent: "center",
            minWidth: "0px",
            overflow: "clip",
          }}
        >
          <div
            style={{
              boxSizing: "border-box",
              color: "#716F73",
              fontFamily: '"Instrument Sans", system-ui',
              fontSize: "var(--font-h4)",
              lineHeight: "26px",
              width: "max-content",
            }}
          >
            is there anything we need to know about?
          </div>
        </div>
      </div>
      <ProgressSlot />
      <div
        style={{
          alignItems: "start",
          alignSelf: "stretch",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          minWidth: "0px",
        }}
      >
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexShrink: 0,
            gap: "12px",
            height: "175px",
            minWidth: "0px",
          }}
        >
          <textarea
            className="arlo-field arlo-field--details"
            style={{ flexBasis: "531px", flexGrow: 1, minWidth: "0px" }}
            placeholder="add anything (optional)"
            aria-label="Additional details (optional)"
            value={data.details}
            onChange={(event) => update({ details: event.target.value })}
          />
        </div>
        <div
          style={{
            alignItems: "end",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            justifyContent: "space-between",
            minWidth: "0px",
          }}
        >
          <div
            style={{
              alignItems: "center",
              boxSizing: "border-box",
              display: "flex",
              gap: "10px",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                boxSizing: "border-box",
                color: "#716F73",
                fontFamily: '"Instrument Sans", system-ui',
                fontSize: "32px",
                lineHeight: "34px",
                minWidth: "max-content",
                width: "max-content",
              }}
            >
              2/3
            </div>
          </div>
          <div
            style={{
              alignItems: "center",
              boxSizing: "border-box",
              display: "flex",
              gap: "12px",
            }}
          >
            <button
              type="button"
              className="arlo-btn arlo-btn--secondary arlo-btn--icon"
              aria-label="Go back"
              onClick={back}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                style={{ flexShrink: 0 }}
                aria-hidden="true"
              >
                <path
                  d="m15 18-6-6 6-6"
                  fill="none"
                  stroke="var(--gray700)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="arlo-btn arlo-btn--secondary"
              onClick={skip}
            >
              <div
                style={{
                  alignItems: "center",
                  boxSizing: "border-box",
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    boxSizing: "border-box",
                    color: "#535254",
                    fontFamily: '"Onest", system-ui',
                    fontSize: "24px",
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    lineHeight: "32px",
                    minWidth: "max-content",
                    width: "max-content",
                  }}
                >
                  Skip
                </div>
              </div>
            </button>
            <button
              type="button"
              className="arlo-btn arlo-btn--primary"
              onClick={next}
            >
              <div
                style={{
                  alignItems: "center",
                  boxSizing: "border-box",
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    boxSizing: "border-box",
                    color: "#262526",
                    fontFamily: '"Onest", system-ui',
                    fontSize: "24px",
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    lineHeight: "32px",
                    minWidth: "max-content",
                    width: "max-content",
                  }}
                >
                  Next
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CONTACT_FIELDS = [
  {
    key: "name",
    label: "Your name",
    placeholder: "Enter your name",
    type: "text",
    autoComplete: "name",
  },
  {
    key: "email",
    label: "Your email address",
    placeholder: "Enter your email address",
    type: "email",
    autoComplete: "email",
  },
  {
    key: "phone",
    label: "Your phone number",
    placeholder: "Enter your phone number",
    type: "tel",
    autoComplete: "tel",
  },
  {
    key: "address",
    label: "Your home address",
    placeholder: "Enter your home address",
    type: "text",
    autoComplete: "street-address",
  },
] as const;

export const ArloBookingContact = () => {
  const { data, update, back, submit } = useContext(ArloBookingContext);

  return (
    <div
      style={{
        alignItems: "start",
        alignSelf: "stretch",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        gap: 36,
        paddingBottom: "24px",
        paddingInline: "24px",
        paddingTop: "32px",
        width: "100%",
      }}
    >
      <div
        style={{
          alignItems: "start",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            minWidth: "0px",
            overflow: "clip",
          }}
        >
          <div
            style={{
              alignSelf: "stretch",
              boxSizing: "border-box",
              color: "#000000",
              fontFamily: '"Onest", system-ui',
              fontSize: "30px",
              fontWeight: 500,
              letterSpacing: "-0.02em",
              lineHeight: "34px",
            }}
          >
            Contact details
          </div>
        </div>
        <div
          style={{
            alignItems: "start",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            justifyContent: "center",
            minWidth: "0px",
            overflow: "clip",
          }}
        >
          <div
            style={{
              boxSizing: "border-box",
              color: "#716F73",
              fontFamily: '"Instrument Sans", system-ui',
              fontSize: "var(--font-h4)",
              lineHeight: "24px",
              minWidth: "0px",
              width: "434px",
            }}
          >
            Provide us with your contact details, so we can react out to you
            after booking
          </div>
        </div>
      </div>
      <ProgressSlot />
      <div
        style={{
          alignItems: "start",
          alignSelf: "stretch",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 28,
          minWidth: "0px",
        }}
      >
        {CONTACT_FIELDS.map((field) => (
          <div
            key={field.key}
            style={{
              alignItems: "start",
              alignSelf: "stretch",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              minWidth: "0px",
            }}
          >
            <div
              style={{
                boxSizing: "border-box",
                color: "#000000",
                fontFamily: '"Onest", system-ui',
                fontSize: "20px",
                fontWeight: 500,
                lineHeight: "24px",
                width: "max-content",
              }}
            >
              {field.label}
            </div>
            <input
              type={field.type}
              className="arlo-field"
              placeholder={field.placeholder}
              aria-label={field.label}
              autoComplete={field.autoComplete}
              value={data[field.key]}
              onChange={(event) =>
                update({
                  [field.key]: event.target.value,
                } as Partial<ArloBookingData>)
              }
            />
          </div>
        ))}
      </div>
      <div
        style={{
          alignItems: "start",
          alignSelf: "stretch",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          minWidth: "0px",
        }}
      >
        <div
          style={{
            alignItems: "end",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            justifyContent: "space-between",
            minWidth: "0px",
          }}
        >
          <div
            style={{
              boxSizing: "border-box",
              color: "#716F73",
              fontFamily: '"Instrument Sans", system-ui',
              fontSize: "32px",
              lineHeight: "34px",
              minWidth: "max-content",
              width: "max-content",
            }}
          >
            3/3
          </div>
          <div
            style={{
              alignItems: "center",
              boxSizing: "border-box",
              display: "flex",
              gap: "12px",
            }}
          >
            <button
              type="button"
              className="arlo-btn arlo-btn--secondary"
              onClick={back}
            >
              <div
                style={{
                  alignItems: "center",
                  boxSizing: "border-box",
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    boxSizing: "border-box",
                    color: "#535254",
                    fontFamily: '"Onest", system-ui',
                    fontSize: "24px",
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    lineHeight: "32px",
                    minWidth: "max-content",
                    width: "max-content",
                  }}
                >
                  Go back
                </div>
              </div>
            </button>
            <button
              type="button"
              className="arlo-btn arlo-btn--primary"
              onClick={submit}
            >
              <div
                style={{
                  alignItems: "center",
                  boxSizing: "border-box",
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    boxSizing: "border-box",
                    color: "#262526",
                    fontFamily: '"Onest", system-ui',
                    fontSize: "24px",
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    lineHeight: "32px",
                    minWidth: "max-content",
                    width: "max-content",
                  }}
                >
                  Submit
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Widget 4: Success widget exported from the "Arlo Page" in Paper.
export const ArloSuccessWidget = () => (
  <div
    style={{
      alignItems: "start",
      alignSelf: "stretch",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      flexShrink: 0,
      gap: 36,
      paddingBottom: "24px",
      paddingInline: "24px",
      paddingTop: "32px",
      width: "100%",
    }}
  >
    <div
      style={{
        alignItems: "start",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div
        style={{
          alignItems: "center",
          alignSelf: "stretch",
          boxSizing: "border-box",
          display: "flex",
          gap: 6,
          minWidth: "0px",
          overflow: "clip",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          style={{ flexShrink: 0 }}
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            fill="var(--green400)"
            stroke="var(--green400)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m16 9-5.5 5.5L8 12"
            fill="none"
            stroke="var(--green100)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div
          style={{
            boxSizing: "border-box",
            color: "#000000",
            fontFamily: '"Onest", system-ui',
            fontSize: "30px",
            fontWeight: 500,
            letterSpacing: "-0.02em",
            lineHeight: "34px",
            width: "100%",
          }}
        >
          Success!
        </div>
      </div>
      <div
        style={{
          alignItems: "start",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          justifyContent: "center",
          minWidth: "0px",
          overflow: "clip",
        }}
      >
        <div
          style={{
            boxSizing: "border-box",
            color: "#716F73",
            fontFamily: '"Instrument Sans", system-ui',
            fontSize: "var(--font-h4)",
            lineHeight: "24px",
            minWidth: "0px",
            width: "434px",
          }}
        >
          Thanks for completing the form, our staff will contact you
          immediatedly for more enquries
        </div>
      </div>
    </div>
  </div>
);

const STEP_KEYS = ["booking", "extras", "contact", "success"] as const;
const STEP_SLIDE_DISTANCE = 28;

const SLIDE_VARIANTS = {
  enter: (direction: ArloBookingDirection) => ({
    opacity: 0,
    x: direction === "forward" ? STEP_SLIDE_DISTANCE : -STEP_SLIDE_DISTANCE,
  }),
  center: { opacity: 1, x: 0 },
  exit: (direction: ArloBookingDirection) => ({
    opacity: 0,
    x: direction === "forward" ? -STEP_SLIDE_DISTANCE : STEP_SLIDE_DISTANCE,
  }),
};

const FADE_VARIANTS = {
  enter: { opacity: 0, x: 0 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 0 },
};

const ArloBookingStepContent = ({ step }: { step: number }) => {
  if (step === 1) return <ArloBookingExtras />;
  if (step === 2) return <ArloBookingContact />;
  if (step === 3) return <ArloSuccessWidget />;
  return <ArloBookingStep1 />;
};

const BookingStep = ({
  direction,
  reducedMotion,
  children,
}: {
  direction: ArloBookingDirection;
  reducedMotion: boolean;
  children: ReactNode;
}) => {
  const isPresent = useIsPresent();

  return (
    <motion.div
      className="arlo-booking-step"
      data-booking-step={isPresent ? "true" : "false"}
      custom={direction}
      variants={reducedMotion ? FADE_VARIANTS : SLIDE_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{
        duration: reducedMotion ? 0.18 : 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
      aria-hidden={!isPresent}
      inert={!isPresent}
      style={{
        alignItems: "start",
        display: "flex",
        flexDirection: "column",
        left: 0,
        pointerEvents: isPresent ? "auto" : "none",
        position: isPresent ? "relative" : "absolute",
        top: 0,
        width: "100%",
      }}
    >
      {children}
    </motion.div>
  );
};

// One persistent card for the whole Arlo booking flow. Step content fades and
// slides horizontally inside it while the card itself changes height; the
// progress bar stays put and fills / drains its three segments.
export const ArloBookingScreen = () => {
  const { direction, step } = useContext(ArloBookingContext);
  const reduceMotion = useReducedMotion() ?? false;
  const cardRef = useRef<HTMLDivElement>(null);
  const [progressY, setProgressY] = useState<number | null>(null);
  // A forward wrap from Success back to Step 1 starts a fresh progress cycle
  // while the bar is hidden, so its segments remount at empty before filling.
  const prevStepRef = useRef(step);
  const [progressCycle, setProgressCycle] = useState(0);

  const stepIndex = Math.min(Math.max(step, 0), STEP_KEYS.length - 1);
  const stepKey = STEP_KEYS[stepIndex];
  const showProgress = stepIndex < 3;

  useLayoutEffect(() => {
    const previous = prevStepRef.current;
    prevStepRef.current = step;
    if (
      previous === STEP_KEYS.length - 1 &&
      step === 0 &&
      direction === "forward"
    ) {
      setProgressCycle((cycle) => cycle + 1);
    }
  }, [step, direction]);

  // Align the persistent progress bar with the current step's layout slot.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const measureProgress = () => {
      const slot = card.querySelector<HTMLElement>(
        '.arlo-booking-step[data-booking-step="true"] [data-progress-slot]',
      );
      if (!slot) return;

      const cardRect = card.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();
      const scale =
        card.offsetWidth > 0 ? cardRect.width / card.offsetWidth : 1;
      const borderTop =
        Number.parseFloat(getComputedStyle(card).borderTopWidth) || 0;
      const nextY =
        (slotRect.top - cardRect.top) / (scale || 1) - borderTop;

      setProgressY((current) =>
        current !== null && Math.abs(current - nextY) < 0.25
          ? current
          : nextY,
      );
    };

    measureProgress();
    const onFontsDone = () => measureProgress();
    document.fonts?.ready.then(onFontsDone).catch(() => undefined);
    document.fonts?.addEventListener("loadingdone", onFontsDone);
    return () => {
      document.fonts?.removeEventListener("loadingdone", onFontsDone);
    };
  }, [stepIndex]);

  return (
    <div
      ref={cardRef}
      className="arlo-booking-card"
      style={{
        alignItems: "start",
        backgroundColor: "#FFFFFF",
        borderColor: "var(--gray200)",
        borderRadius: "12px",
        borderStyle: "solid",
        borderWidth: "2px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        fontSynthesis: "none",
        MozOsxFontSmoothing: "grayscale",
        overflow: "clip",
        overflowWrap: "anywhere",
        position: "relative",
        WebkitFontSmoothing: "antialiased",
        width: "480px",
      }}
    >
      <AnimatePresence initial={false} custom={direction}>
        <BookingStep
          key={stepKey}
          direction={direction}
          reducedMotion={reduceMotion}
        >
          <ArloBookingStepContent step={stepIndex} />
        </BookingStep>
      </AnimatePresence>

      {progressY !== null && (
        <motion.div
          aria-hidden="true"
          className="arlo-booking-progress"
          initial={false}
          animate={{ y: progressY, opacity: showProgress ? 1 : 0 }}
          transition={{
            y: reduceMotion
              ? { duration: 0 }
              : { type: "spring", duration: 0.3, bounce: 0 },
            opacity: {
              duration: reduceMotion ? 0.18 : 0.2,
              ease: "easeOut",
            },
          }}
          style={{
            ...progressTrackStyle,
            left: "24px",
            pointerEvents: "none",
            position: "absolute",
            right: "24px",
            top: 0,
            zIndex: 2,
          }}
        >
          {[0, 1, 2].map((segment) => (
            <div
              key={segment}
              style={{
                ...progressSegmentStyle,
                backgroundColor: "var(--gray200)",
              }}
            >
              <motion.div
                key={`${progressCycle}-${segment}`}
                initial={reduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: segment <= stepIndex ? 1 : 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 0.5, ease: "easeOut" }
                }
                style={{
                  backgroundColor: "#0AF57C",
                  height: "100%",
                  transformOrigin: "left center",
                  width: "100%",
                }}
              />
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
};
