import "./hero-animation.css";

/** machine.svg — the two cutout gears are separate groups so they can turn. */
const MachineArt = () => (
  <g
    fill="#fff"
    stroke="#000"
    strokeWidth="5"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <path d="M230 140 L262 55 L370 18 L396 80 L320 108 L318 140 Z" fill="#fff" />
    <path d="M362 8 L408 90" fill="#fff" />
    <path d="M10 185 L80 220 V300 L10 335 Z" fill="#fff" />
    <path d="M80 140 H420 V400 H80 Z" fill="#fff" />
    <path d="M110 400 V430 H160 V400 M340 400 V430 H390 V400" fill="#fff" />
    <path d="M115 170 H270 V205 H115 Z" fill="#fff" />
    <circle cx="330" cy="188" r="13" fill="#fff" />
    <circle cx="375" cy="188" r="13" fill="#000" />
    <g transform="translate(110 230)">
      <g className="hero-animation__gear hero-animation__gear--large">
        <polygon points="148.0,78.0 146.7,91.7 131.6,100.2 126.2,110.2 127.5,127.5 116.9,136.2 100.2,131.6 89.3,134.9 78.0,148.0 64.3,146.7 55.8,131.6 45.8,126.2 28.5,127.5 19.8,116.9 24.4,100.2 21.1,89.3 8.0,78.0 9.3,64.3 24.4,55.8 29.8,45.8 28.5,28.5 39.1,19.8 55.8,24.4 66.7,21.1 78.0,8.0 91.7,9.3 100.2,24.4 110.2,29.8 127.5,28.5 136.2,39.1 131.6,55.8 134.9,66.7" />
        <circle cx="78" cy="78" r="21.0" fill="#fff" />
      </g>
    </g>
    <g transform="translate(265 265)">
      <g className="hero-animation__gear hero-animation__gear--small">
        <polygon points="112.0,60.0 111.0,70.1 97.0,75.3 93.3,82.2 96.8,96.8 88.9,103.2 75.3,97.0 67.8,99.2 60.0,112.0 49.9,111.0 44.7,97.0 37.8,93.3 23.2,96.8 16.8,88.9 23.0,75.3 20.8,67.8 8.0,60.0 9.0,49.9 23.0,44.7 26.7,37.8 23.2,23.2 31.1,16.8 44.7,23.0 52.2,20.8 60.0,8.0 70.1,9.0 75.3,23.0 82.2,26.7 96.8,23.2 103.2,31.1 97.0,44.7 99.2,52.2" />
        <circle cx="60" cy="60" r="15.6" fill="#fff" />
      </g>
    </g>
  </g>
);

/** law-firm.svg — the door sits at x 205–295, y 235–380 of its 500×450 viewBox. */
const LawFirmArt = () => (
  <g
    fill="#fff"
    stroke="#000"
    strokeWidth="5"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <path d="M20 130 L250 20 L480 130 Z" fill="#fff" />
    <path d="M40 130 H460 V160 H40 Z M60 160 H440 V380 H60 Z" fill="#fff" />
    <path
      d="M79 175 H121 M85 175 V365 M115 175 V365 M79 365 H121"
      fill="none"
    />
    <path
      d="M149 175 H191 M155 175 V365 M185 175 V365 M149 365 H191"
      fill="none"
    />
    <path
      d="M309 175 H351 M315 175 V365 M345 175 V365 M309 365 H351"
      fill="none"
    />
    <path
      d="M379 175 H421 M385 175 V365 M415 175 V365 M379 365 H421"
      fill="none"
    />
    <path d="M205 380 V235 H295 V380 M250 235 V380" fill="#fff" />
    <path
      d="M250 55 V118 M220 70 H280 M220 70 L205 98 H235 Z M280 70 L265 98 H295 Z M230 118 H270"
      fill="#fff"
    />
    <path d="M35 380 H465 V404 H35 Z M15 404 H485 V430 H15 Z" fill="#fff" />
  </g>
);

/** paper.svg */
const PaperArt = () => (
  <g
    fill="#fff"
    stroke="#000"
    strokeWidth="5"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <path d="M15 10 H80 L105 35 V140 H15 Z" fill="#fff" />
    <path d="M80 10 V35 H105 M32 60 H88 M32 82 H88 M32 104 H68" fill="none" />
  </g>
);

/**
 * Hero loop (~3.5s): the mirrored machine's gears turn and it shakes, a sheet
 * pops out of its side cone, arcs over to the law firm's door, shrinks inside,
 * the firm gives a small bounce, then everything rests for ~1s before repeating.
 * Geometry below is authored in the 732×200 scene space.
 */
export const HeroAnimation = () => (
  <div
    className="hero-animation"
    role="img"
    aria-label="A machine printing a document and sending it across to a law firm"
  >
    <svg
      className="hero-animation__scene"
      viewBox="0 0 732 200"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <g className="hero-animation__machine">
        <g className="hero-animation__shake">
          {/* Mirrored so the side cone opens toward the firm on the right. */}
          <g transform="translate(252.267 0) scale(-1 1)">
            <svg
              x="44"
              y="19.5"
              width="164.267"
              height="168"
              viewBox="0 0 440 450"
            >
              <MachineArt />
            </svg>
          </g>
        </g>
      </g>

      <g className="hero-animation__firm">
        <g className="hero-animation__bounce">
          <svg
            x="492.4"
            y="12"
            width="195.56"
            height="176"
            viewBox="0 0 500 450"
          >
            <LawFirmArt />
          </svg>
        </g>
      </g>

      <g className="hero-animation__paper">
        <g className="hero-animation__paper-x">
          <g className="hero-animation__paper-y">
            <g className="hero-animation__sheet">
              <svg x="0" y="0" width="46" height="57.5" viewBox="0 0 120 150">
                <PaperArt />
              </svg>
            </g>
          </g>
        </g>
      </g>
    </svg>
  </div>
);
