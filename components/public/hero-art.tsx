export function HeroArt() {
  return (
    <svg
      viewBox="0 0 520 340"
      role="img"
      aria-label="Illustration of a recycling bin among green hills and leaves"
      className="w-full"
    >
      <defs>
        <linearGradient id="sky" x2="1" y2="1">
          <stop stopColor="#d8efde" />
          <stop offset="1" stopColor="#a6cfb9" />
        </linearGradient>
        <linearGradient id="bin" x2="1" y2="1">
          <stop stopColor="#37896a" />
          <stop offset="1" stopColor="#13503b" />
        </linearGradient>
      </defs>
      <rect width="520" height="340" rx="24" fill="url(#sky)" />
      <circle cx="395" cy="75" r="39" fill="#f8e4a3" />
      <path
        d="M0 207 Q90 119 185 187 T375 174 T520 155 V340 H0Z"
        fill="#80b698"
      />
      <path
        d="M0 250 Q104 171 210 229 T410 206 T520 205 V340 H0Z"
        fill="#4f9574"
      />
      <path d="M0 297 Q115 232 242 268 T520 240 V340 H0Z" fill="#317858" />
      <ellipse
        cx="269"
        cy="302"
        rx="115"
        ry="16"
        fill="#205a42"
        opacity=".35"
      />
      <g transform="translate(190 100)">
        <path
          d="M12 55 L142 55 130 187 Q128 198 116 200 H37 Q24 198 23 185Z"
          fill="url(#bin)"
        />
        <path
          d="M3 46 Q3 37 14 35 L44 30 113 30 143 36 Q151 39 151 48 L151 58 H3Z"
          fill="#216449"
        />
        <path
          d="M52 30 V20 Q52 13 61 13 H95 Q104 13 104 20 V30"
          fill="none"
          stroke="#216449"
          strokeWidth="9"
        />
        <path
          d="M76 87 l-13 22 -9 -5 5 17 17 -4 -8 -5 13 -21Z M99 125 l-24 0 0 -10 -13 13 13 12 0 -9 24 0Z M70 151 l-12 -20 8 -5 -17 -5 -5 17 8 -4 12 22Z"
          fill="#d8efde"
        />
        <path
          d="M34 73 L43 179"
          stroke="#8bc7a2"
          strokeWidth="4"
          opacity=".4"
        />
      </g>
      <g fill="#205e43">
        <path d="M76 280 Q49 220 73 179 Q103 219 76 280Z" />
        <path d="M79 278 Q89 224 130 214 Q126 259 79 278Z" />
        <path d="M435 273 Q411 229 428 196 Q452 226 435 273Z" />
        <path d="M438 273 Q451 230 482 222 Q479 256 438 273Z" />
      </g>
      <g fill="#e2f3e6" opacity=".7">
        <circle cx="117" cy="75" r="4" />
        <circle cx="151" cy="104" r="3" />
        <circle cx="350" cy="46" r="3" />
      </g>
    </svg>
  );
}
