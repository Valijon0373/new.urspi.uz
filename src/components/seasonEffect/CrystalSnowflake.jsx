/**
 * Shared SVG <defs> for a detailed 6-pointed crystalline dendritic snowflake,
 * styled with icy blue facets, translucent frost fills, and crisp white specular ridges
 * so it remains visible and luminous on both light and dark page backgrounds.
 */
export function CrystalSnowflakeDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <defs>
        {/* Main translucent crystal ice gradient */}
        <linearGradient id="urspi-snow-ice-main" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="35%" stopColor="#e8f4ff" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#a9d4ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#6aa8ec" stopOpacity="0.88" />
        </linearGradient>

        {/* Left/bright specular crystal facet */}
        <linearGradient id="urspi-snow-facet-light" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#eef7ff" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#b9dcff" stopOpacity="0.85" />
        </linearGradient>

        {/* Right/cool refracted crystal facet */}
        <linearGradient id="urspi-snow-facet-cool" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d7ecff" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#8ec2f8" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#4c84c8" stopOpacity="0.86" />
        </linearGradient>

        {/* Central crystalline prism core */}
        <radialGradient id="urspi-snow-core" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="45%" stopColor="#d9eeff" stopOpacity="0.95" />
          <stop offset="80%" stopColor="#88bef6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#4f86c6" stopOpacity="0.85" />
        </radialGradient>

        {/* Reusable dendritic side branch (long, with secondary crystal twigs) */}
        <g id="urspi-snow-branch-long">
          {/* Branch crystal body */}
          <path
            d="M 0,0 L -2.3,-3 L -2.1,-10 L -5.5,-13.5 L -4.2,-15.3 L -2,-13.4 L -1.9,-19.5 L -5,-22.8 L -3.7,-24.4 L -1.8,-22.6 L -1.5,-27.5 L 0,-31.5 L 1.5,-27.5 L 1.8,-22.6 L 3.7,-24.4 L 5,-22.8 L 1.9,-19.5 L 2,-13.4 L 4.2,-15.3 L 5.5,-13.5 L 2.1,-10 L 2.3,-3 Z"
            fill="url(#urspi-snow-ice-main)"
            stroke="#5a94d6"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Secondary dendritic crystal twigs at ±60° */}
          <path
            d="M -1.5,-9 L -8.5,-14.5 L -7.6,-16.4 L -1.6,-12.5 Z M 1.5,-9 L 8.5,-14.5 L 7.6,-16.4 L 1.6,-12.5 Z"
            fill="url(#urspi-snow-facet-light)"
            stroke="#6ba3e0"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          <path
            d="M -1.3,-17.5 L -6.8,-22 L -6,-23.6 L -1.4,-20.4 Z M 1.3,-17.5 L 6.8,-22 L 6,-23.6 L 1.4,-20.4 Z"
            fill="url(#urspi-snow-facet-cool)"
            stroke="#5a94d6"
            strokeWidth="0.65"
            strokeLinejoin="round"
          />
          {/* Specular white ridge */}
          <line
            x1="0"
            y1="-1"
            x2="0"
            y2="-29.5"
            stroke="#ffffff"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.95"
          />
          <line
            x1="-1"
            y1="-10.5"
            x2="-7.2"
            y2="-15"
            stroke="#ffffff"
            strokeWidth="0.7"
            strokeLinecap="round"
            opacity="0.85"
          />
          <line
            x1="1"
            y1="-10.5"
            x2="7.2"
            y2="-15"
            stroke="#ffffff"
            strokeWidth="0.7"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>

        {/* Reusable dendritic side branch (medium, with crystal barbs) */}
        <g id="urspi-snow-branch-med">
          <path
            d="M 0,0 L -2.1,-2.8 L -1.9,-9.5 L -5.8,-13.2 L -4.7,-14.8 L -1.7,-12.5 L -1.5,-18.5 L 0,-22.5 L 1.5,-18.5 L 1.7,-12.5 L 4.7,-14.8 L 5.8,-13.2 L 1.9,-9.5 L 2.1,-2.8 Z"
            fill="url(#urspi-snow-ice-main)"
            stroke="#5a94d6"
            strokeWidth="0.85"
            strokeLinejoin="round"
          />
          <line
            x1="0"
            y1="-1"
            x2="0"
            y2="-20.8"
            stroke="#ffffff"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.95"
          />
        </g>

        {/* Reusable dendritic side branch (short outer crystal prong) */}
        <g id="urspi-snow-branch-short">
          <path
            d="M 0,0 L -1.8,-2.5 L -1.6,-9 L 0,-13.5 L 1.6,-9 L 1.8,-2.5 Z"
            fill="url(#urspi-snow-facet-light)"
            stroke="#5a94d6"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <line
            x1="0"
            y1="-1"
            x2="0"
            y2="-12"
            stroke="#ffffff"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.95"
          />
        </g>

        {/* One complete 60° crystalline dendritic arm pointing straight up (-Y) */}
        <g id="urspi-snow-arm">
          {/* Inner crystalline web / small facets near center */}
          <path
            d="M -3.5,-15 L -11,-21 L -9.5,-24 L -3.5,-20 Z M 3.5,-15 L 11,-21 L 9.5,-24 L 3.5,-20 Z"
            fill="url(#urspi-snow-facet-cool)"
            stroke="#5a94d6"
            strokeWidth="0.75"
            strokeLinejoin="round"
          />

          {/* Lower-mid dendritic branches at y = -36 */}
          <g transform="translate(0, -36) rotate(60)">
            <use href="#urspi-snow-branch-med" />
          </g>
          <g transform="translate(0, -36) rotate(-60)">
            <use href="#urspi-snow-branch-med" />
          </g>

          {/* Main hero dendritic branches at y = -53 */}
          <g transform="translate(0, -53) rotate(60)">
            <use href="#urspi-snow-branch-long" />
          </g>
          <g transform="translate(0, -53) rotate(-60)">
            <use href="#urspi-snow-branch-long" />
          </g>

          {/* Upper-mid dendritic branches at y = -70 */}
          <g transform="translate(0, -70) rotate(60)">
            <use href="#urspi-snow-branch-med" />
          </g>
          <g transform="translate(0, -70) rotate(-60)">
            <use href="#urspi-snow-branch-med" />
          </g>

          {/* Outer crystal barbs near tip at y = -81 */}
          <g transform="translate(0, -81) rotate(58)">
            <use href="#urspi-snow-branch-short" />
          </g>
          <g transform="translate(0, -81) rotate(-58)">
            <use href="#urspi-snow-branch-short" />
          </g>

          {/* Main faceted crystal spine (left light facet + right cool facet) */}
          <path
            d="M 0,-6 L -4.2,-12 L -3.6,-34 L -4.4,-37 L -3.3,-51 L -4.2,-54 L -3,-69 L -3.6,-72 L -2.7,-81 L -4.8,-84.5 L -2.3,-89 L 0,-95 L 0,-6 Z"
            fill="url(#urspi-snow-facet-light)"
            stroke="#6aa4e2"
            strokeWidth="0.85"
            strokeLinejoin="round"
          />
          <path
            d="M 0,-6 L 4.2,-12 L 3.6,-34 L 4.4,-37 L 3.3,-51 L 4.2,-54 L 3,-69 L 3.6,-72 L 2.7,-81 L 4.8,-84.5 L 2.3,-89 L 0,-95 L 0,-6 Z"
            fill="url(#urspi-snow-facet-cool)"
            stroke="#4c84c8"
            strokeWidth="0.85"
            strokeLinejoin="round"
          />

          {/* Bright glassy specular ridge running down the center of the crystal spine */}
          <line
            x1="0"
            y1="-9"
            x2="0"
            y2="-92.5"
            stroke="#ffffff"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.98"
          />
          {/* Crisp refraction glints at main branch junctions */}
          <circle cx="0" cy="-36" r="1.4" fill="#ffffff" opacity="0.95" />
          <circle cx="0" cy="-53" r="1.6" fill="#ffffff" opacity="0.98" />
          <circle cx="0" cy="-70" r="1.3" fill="#ffffff" opacity="0.95" />
        </g>

        {/* Full 6-fold crystalline snowflake assembled from 6 rotated arms + core */}
        <g id="urspi-crystal-snowflake">
          <use href="#urspi-snow-arm" />
          <use href="#urspi-snow-arm" transform="rotate(60)" />
          <use href="#urspi-snow-arm" transform="rotate(120)" />
          <use href="#urspi-snow-arm" transform="rotate(180)" />
          <use href="#urspi-snow-arm" transform="rotate(240)" />
          <use href="#urspi-snow-arm" transform="rotate(300)" />

          {/* Central hexagonal ice-crystal prism */}
          <polygon
            points="0,-13 11.2,-6.5 11.2,6.5 0,13 -11.2,6.5 -11.2,-6.5"
            fill="url(#urspi-snow-core)"
            stroke="#5a94d6"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <polygon
            points="0,-7.8 6.8,-3.9 6.8,3.9 0,7.8 -6.8,3.9 -6.8,-3.9"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.2"
            opacity="0.95"
          />
          <circle cx="0" cy="0" r="2.6" fill="#ffffff" opacity="0.98" />
        </g>
      </defs>
    </svg>
  );
}
