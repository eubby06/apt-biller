export const widgetColors = {
  green: {
    background: "bg-green-500",
    border: "border-green-200",
    text: "text-green-200",
  },
  orange: {
    background: "bg-orange-500",
    border: "border-orange-200",
    text: "text-orange-200",
  },
  red: {
    background: "bg-red-500",
    border: "border-red-200",
    text: "text-red-200",
  },
} as const;

export type WidgetColor = keyof typeof widgetColors;
