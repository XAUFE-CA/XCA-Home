<template>
  <svg viewBox="-400 -210 800 420" fill="none" class="sphere">
    <defs>
      <radialGradient id="water" cx=".31" cy=".19" r=".84">
        <stop stop-color="#ffffff" />
        <stop offset=".15" stop-color="#e3f5ff" />
        <stop offset=".36" stop-color="#a5d9ff" />
        <stop offset=".57" stop-color="#61acff" />
        <stop offset=".78" stop-color="#2f84ef" />
        <stop offset=".9" stop-color="#5ebeff" />
        <stop offset="1" stop-color="#d1fcff" />
      </radialGradient>
      <radialGradient id="shell" cx=".5" cy=".5" r=".5">
        <stop offset=".7" stop-color="#addfff" stop-opacity="0" />
        <stop offset=".89" stop-color="#ebffff" stop-opacity=".24" />
        <stop offset=".96" stop-color="white" stop-opacity=".82" />
        <stop offset=".983" stop-color="#75b6ff" stop-opacity=".42" />
        <stop offset="1" stop-color="#2674eb" stop-opacity=".78" />
      </radialGradient>
      <linearGradient id="ribbon" x1=".12" y1=".4" x2=".78" y2=".72">
        <stop stop-color="#dafbff" stop-opacity="0" />
        <stop offset=".44" stop-color="#d5faff" />
        <stop offset=".64" stop-color="#efffff" stop-opacity=".9" />
        <stop offset="1" stop-color="#99ceff" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="lens" x1=".2" y1=".15" x2=".66" y2=".84">
        <stop stop-color="white" />
        <stop offset=".5" stop-color="#f2fdff" stop-opacity=".6" />
        <stop offset="1" stop-color="#c4e9ff" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="thread">
        <stop stop-color="#449eff" stop-opacity="0" />
        <stop offset=".18" stop-color="#4794ff" />
        <stop offset=".34" stop-color="#fff" />
        <stop offset=".65" stop-color="#fff" />
        <stop offset=".8" stop-color="#338fff" />
        <stop offset="1" stop-color="#53aeff" stop-opacity="0" />
      </linearGradient>
      <radialGradient id="port" cx=".45" cy=".38" r=".62">
        <stop stop-color="#fff" />
        <stop offset=".44" stop-color="#e7fcff" />
        <stop offset=".8" stop-color="#8ce5ff" />
        <stop offset="1" stop-color="#368bff" />
      </radialGradient>
      <g id="hub">
        <circle
          r="7.5"
          fill="#076ad6"
          fill-opacity=".34"
          stroke="#c3f6ff"
          stroke-width=".9"
        />
        <circle r="4" fill="url(#port)" stroke="#fff" />
      </g>
      <path
        id="connections"
        d="M-87 7Q-65-21-37-9Q5 16 44-37Q65-48 86-26M-37-9Q-17 40 15 37Q56 32 73 4M15 37Q19-5 44-37"
      />
      <clipPath id="ball"><circle r="96" /></clipPath>
      <filter id="bleed" x="-50%" y="-100%" width="200%" height="300%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
    <g clip-path="url(#ball)">
      <circle r="96" fill="url(#water)" />
      <path
        d="M-81 -51 Q-57 55 69 -51 C105 -44 82 19 20 38 C-20 47 -79 45 -81 -51Z"
        fill="#287feb"
        opacity=".52"
        filter="url(#bleed)"
      />
      <path
        d="M-98 8 C-71 64 6 45 55 -19 Q83 -52 78 -76 C124 -13 59 75 -24 81 Q-84 75 -98 8Z"
        fill="url(#ribbon)"
        opacity=".83"
        filter="url(#bleed)"
      />
      <path
        d="M-105 -25 C-95 71 5 57 63 -21 Q-4 109 -105 26Z"
        fill="url(#ribbon)"
        opacity=".72"
      />
      <path
        d="M-83 -37 C-48 -98 25 -105 67 -53 C42 -87 -42 33 -83 -37Z"
        fill="url(#lens)"
        opacity=".95"
      />
      <path
        d="M-74 -47 C-46 -87 -5 -96 30 -83 C2 -85 -37 -66 -53 -49 Q-81 -22 -74 -47Z"
        fill="white"
        opacity=".85"
      />
      <path
        d="M20 -80 Q77 -72 77 -24 Q50 -85 -25 -17Z"
        fill="url(#lens)"
        opacity=".57"
      />
      <path
        d="M-86 11 Q-80 73 5 75 C-28 87 -82 70 -86 11Z"
        fill="#2975f6"
        filter="url(#bleed)"
      />
      <ellipse
        cx="4"
        cy="76"
        rx="55"
        ry="9"
        transform="rotate(-13 4 76)"
        fill="#98ffff"
        filter="url(#bleed)"
      />
      <path
        d="M-42 77 C1 93 77 47 86 -5 C84 51 14 108 -42 77Z"
        fill="#f5ffff"
        opacity=".95"
      />
      <path
        d="M-84 -29 C-97 46 -31 97 52 62 M-62 -65 C-88 -11 17 -6 69 -65"
        stroke="#fff"
        opacity=".43"
      />
      <g
        transform="rotate(-17)"
        stroke="#dcf9ff"
        stroke-width=".8"
        opacity=".44"
      >
        <ellipse rx="37" ry="95" />
        <ellipse rx="75" ry="95" />
        <path
          d="M-95 0Q0 34 95 0M-86-40Q0-10 86-40M-86 40Q0 72 86 40M-55 77Q0 90 55 77"
        />
      </g>
      <g class="network">
        <use
          href="#connections"
          stroke="#075ad1"
          stroke-width="3"
          opacity=".28"
        />
        <use href="#connections" stroke="#c0f6ff" stroke-width="1.5" />
        <use
          href="#connections"
          class="packet"
          stroke="#fff"
          stroke-width="2.7"
          stroke-linecap="round"
          stroke-dasharray="10 124"
        />
        <path
          d="M-75-48Q-60 15-37-9Q-36-48 8-65Q50-76 44-37M-37-9Q-60 42-32 64L15 37Q44 37 49 63M44-37 73 4 86-26"
          stroke="#e1faff"
          opacity=".74"
        />
        <g fill="url(#port)" stroke="#fff">
          <circle cx="-87" cy="7" r="2.5" />
          <circle cx="-75" cy="-48" r="2.5" />
          <circle cx="8" cy="-65" r="3" />
          <circle cx="86" cy="-26" r="2.5" />
          <circle cx="73" cy="4" r="3.6" />
          <circle cx="-32" cy="64" r="3" />
          <circle cx="49" cy="63" r="2.4" />
        </g>
        <use href="#hub" x="-37" y="-9" />
        <use href="#hub" x="44" y="-37" />
        <use href="#hub" x="15" y="37" />
        <circle
          class="broadcast"
          cx="-37"
          cy="-9"
          r="9"
          stroke="white"
          stroke-width="1.2"
        />
        <circle
          class="broadcast reply"
          cx="44"
          cy="-37"
          r="9"
          stroke="white"
          stroke-width="1.2"
        />
      </g>
      <circle r="96" fill="url(#shell)" />
      <circle r="93" stroke="white" opacity=".78" stroke-width="1.3" />
      <ellipse
        cx="-60"
        cy="-53"
        rx="12"
        ry="4"
        transform="rotate(-41 -60 -53)"
        fill="white"
      />
      <circle cx="-72" cy="-39" r="2.5" fill="white" />
    </g>
    <g transform="rotate(-20)">
      <path
        d="M-246 1 A246 54 0 0 0 246 1"
        stroke="url(#thread)"
        stroke-width="1.65"
      />
      <path
        d="M-245 1 A245 57 0 0 0 245 1"
        stroke="url(#thread)"
        opacity=".6"
      />
      <path
        class="relay"
        d="M-245 1 A245 57 0 0 0 245 1"
        stroke="url(#thread)"
        stroke-linecap="round"
        stroke-width="3"
        stroke-dasharray="17 262"
      />
    </g>
    <path
      d="M-133 -86 C-114 -9 39 110 166 103"
      stroke="url(#thread)"
      opacity=".8"
    />
  </svg>
</template>

<style scoped>
.network {
  animation: sway 12s ease-in-out infinite alternate;
}
.packet {
  animation: transmit 4.8s linear infinite;
}
.relay {
  animation: orbit 8s linear infinite;
}
.broadcast {
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0.56;
  animation: broadcast 4.8s ease-out infinite;
}
.reply {
  animation-delay: -2.4s;
}
@keyframes sway {
  to {
    transform: rotate(7deg) translate(4px, -3px);
  }
}
@keyframes transmit {
  to {
    stroke-dashoffset: -134;
  }
}
@keyframes orbit {
  to {
    stroke-dashoffset: -558;
  }
}
@keyframes broadcast {
  0% {
    opacity: 0.9;
    transform: scale(0.88);
  }
  45%,
  100% {
    opacity: 0;
    transform: scale(2.45);
  }
}
</style>
