<template>
  <svg class="judge" viewBox="-400 -210 800 420" fill="none" lang="en">
    <defs>
      <linearGradient id="line-wash">
        <stop stop-color="currentColor" stop-opacity=".16" />
        <stop offset="1" stop-color="currentColor" stop-opacity="0" />
      </linearGradient>
    </defs>
    <g transform="matrix(1 -.14 .045 1 0 -2)">
      <path d="M-110-97V53M-93 65H130" stroke="currentColor" opacity=".34" />
      <g class="statement">
        <rect x="-110" y="-59" width="246" height="30" fill="url(#line-wash)" />
        <path d="M-110-59v30" stroke="currentColor" stroke-width="2.5" />
      </g>
      <g fill="currentColor" opacity=".6" text-anchor="end" font-size="16">
        <text v-for="n in 5" :key="n" x="-126" :y="31 * n - 102">{{ n }}</text>
      </g>
      <g font-size="22" fill="var(--code)">
        <text x="-93" y="-70">
          <tspan class="type">int</tspan>
          main() {
        </text>
        <text x="-67" y="-39">
          <tspan class="type">int</tspan>
          a, b;
        </text>
        <text x="-67" y="-8">
          <tspan fill="currentColor">cin</tspan>
          &gt;&gt; a &gt;&gt; b;
        </text>
        <text x="-67" y="23">
          <tspan fill="currentColor">cout</tspan>
          &lt;&lt; a + b;
        </text>
        <text x="-93" y="54">}</text>
      </g>
      <g fill="currentColor">
        <g
          v-for="n in 5"
          :key="n"
          :transform="`translate(${(n - 1) * 21 - 93} 86)`"
        >
          <rect width="16" height="5" opacity=".18" />
          <rect
            class="passed"
            width="16"
            height="5"
            :style="{ animationDelay: `${(n - 1) * 0.45}s` }"
          />
        </g>
        <g text-anchor="end" font-size="19">
          <text x="130" y="95" class="pending">Judging</text>
          <text x="130" y="95" class="accepted">Accepted</text>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.judge {
  --code: #12463f;
  --type: #2567a0;
  color: #00775c;
  font:
    500 1rem ui-monospace,
    Consolas,
    monospace;
}
[data-theme="dark"] .judge {
  --code: #d9fff1;
  --type: #8bc9ff;
  color: #60e2b5;
}
.type {
  fill: var(--type);
}
/* The unanimated drawing is the completed run. */
.statement {
  opacity: 0;
  animation: read-code 9s var(--ease) infinite;
}
.passed {
  animation: pass 9s var(--ease) infinite;
}
.pending {
  opacity: 0;
  animation: judging 9s ease infinite;
}
.accepted {
  animation: verdict 9s ease infinite;
}
@keyframes read-code {
  0%,
  20% {
    opacity: 0;
    transform: translateY(0);
  }
  23%,
  30% {
    opacity: 1;
    transform: translateY(0);
  }
  32%,
  38% {
    transform: translateY(31px);
  }
  40%,
  46% {
    opacity: 1;
    transform: translateY(62px);
  }
  49%,
  100% {
    opacity: 0;
    transform: translateY(62px);
  }
}
@keyframes pass {
  0%,
  17%,
  46%,
  100% {
    opacity: 1;
    transform: scaleX(1);
  }
  21%,
  42% {
    opacity: 0;
    transform: scaleX(0);
  }
}
@keyframes judging {
  0%,
  20%,
  68%,
  100% {
    opacity: 0;
  }
  24%,
  65% {
    opacity: 1;
  }
}
@keyframes verdict {
  0%,
  18%,
  71%,
  100% {
    opacity: 1;
  }
  22%,
  67% {
    opacity: 0;
  }
}
</style>
