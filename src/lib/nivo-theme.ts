import type { PartialTheme } from "@nivo/theming";

export const nivoTheme: PartialTheme = {
  background: "transparent",
  text: {
    fill: "#C9D4E5",
    fontSize: 12,
    fontFamily: "var(--font-sans), system-ui, sans-serif",
  },
  tooltip: {
    container: {
      background: "#152033",
      color: "#F3F6FB",
      fontSize: 12,
      borderRadius: 10,
      boxShadow: "0 12px 40px rgba(0, 0, 0, 0.35)",
      border: "1px solid rgba(116, 172, 223, 0.2)",
    },
  },
  grid: {
    line: {
      stroke: "rgba(116, 172, 223, 0.12)",
    },
  },
  axis: {
    domain: {
      line: {
        stroke: "rgba(116, 172, 223, 0.2)",
      },
    },
    ticks: {
      line: {
        stroke: "rgba(116, 172, 223, 0.2)",
      },
      text: {
        fill: "#8EA0B8",
        fontSize: 11,
      },
    },
    legend: {
      text: {
        fill: "#C9D4E5",
        fontSize: 12,
      },
    },
  },
  labels: {
    text: {
      fill: "#F3F6FB",
      fontWeight: 600,
    },
  },
};

export const pieColors = ["#74ACDF", "#D4A017", "#3D9B74", "#8B7CF6", "#E07A3D", "#EF6B6B"];
