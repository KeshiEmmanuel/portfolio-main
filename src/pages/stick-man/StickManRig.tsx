import type { ReactNode } from "react";
import { RIG_SKELETON, type RigElementRefs } from "./stickManRigModel";
import { STICK_MAN_RIG_CONFIG } from "./stickManConfig";

type StickManRigProps = {
  refs: RigElementRefs;
  viewBox: string;
  className?: string;
  /** Scene props drawn behind the figure in the same stage. */
  backdrop?: ReactNode;
  /** Scene props rendered in the same stage, so they rise and sink with the figure. */
  children?: ReactNode;
};

const { torso, headOffset, headRadius, upperArm, forearm, thigh, shin, foot } =
  RIG_SKELETON;
const rig = STICK_MAN_RIG_CONFIG;

export const StickManRig = ({
  refs,
  viewBox,
  className,
  backdrop,
  children,
}: StickManRigProps) => (
  <svg
    className={["stick-man__figure", className].filter(Boolean).join(" ")}
    viewBox={viewBox}
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth={rig.strokeWidthPx}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <g ref={refs.stage}>
      {backdrop}
      <g ref={refs.root}>
        <g ref={refs.legL}>
          <line x1="0" y1="0" x2="0" y2={thigh} />
          <g ref={refs.shinL}>
            <line x1="0" y1="0" x2="0" y2={shin} />
            <g ref={refs.footL}>
              <line x1="0" y1="0" x2="0" y2={foot} />
            </g>
          </g>
        </g>
        <g ref={refs.legR}>
          <line x1="0" y1="0" x2="0" y2={thigh} />
          <g ref={refs.shinR}>
            <line x1="0" y1="0" x2="0" y2={shin} />
            <g ref={refs.footR}>
              <line x1="0" y1="0" x2="0" y2={foot} />
            </g>
          </g>
        </g>
        <g ref={refs.torso}>
          <line x1="0" y1="0" x2="0" y2={-torso} />
          <g ref={refs.armL}>
            <line x1="0" y1="0" x2="0" y2={upperArm} />
            <g ref={refs.foreL}>
              <line x1="0" y1="0" x2="0" y2={forearm} />
            </g>
          </g>
          <g ref={refs.armR}>
            <line x1="0" y1="0" x2="0" y2={upperArm} />
            <g ref={refs.foreR}>
              <line x1="0" y1="0" x2="0" y2={forearm} />
            </g>
          </g>
          <g ref={refs.head}>
            <circle
              className="stick-man__head"
              cx="0"
              cy={-headOffset}
              r={headRadius}
              fill="#fff"
            />
          </g>
        </g>
      </g>
      {children}
    </g>
  </svg>
);
