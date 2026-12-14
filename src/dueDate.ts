function parseMonthDay(
  moveInDate: string,
): { month: number; day: number } | null {
  const match = /^(?:\d{4}-)?(\d{2})-(\d{2})/.exec(moveInDate);
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  const check = new Date(2024, month - 1, day);
  if (check.getMonth() !== month - 1 || check.getDate() !== day) return null;
  return { month, day };
}

export function isAlmostDue(
  moveInDate: string,
  today = new Date(),
): boolean | null {
  const parsed = parseMonthDay(moveInDate);
  if (!parsed) return null;

  for (let offset = 0; offset <= 2; offset++) {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + offset,
    );
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    if (date.getDate() === Math.min(parsed.day, lastDay)) {
      return true;
    }
  }

  return false;
}

export function formatMonthDay(moveInDate: string) {
  const parsed = parseMonthDay(moveInDate);
  if (!parsed) return "";
  const { day, month } = parsed;

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Determine the ordinal suffix
  const getOrdinal = (n: number) => {
    if (n > 3 && n < 21) return "th";
    switch (n % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  };

  return `${day}${getOrdinal(day)} ${months[month - 1]}`;
}

export function getDueDate(moveInDate: string) {
  const parsed = parseMonthDay(moveInDate);
  if (!parsed) return "";
  const { day } = parsed;

  const now = new Date();
  const monthIndex = now.getMonth();

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Determine the ordinal suffix
  const getOrdinal = (n: number) => {
    if (n > 3 && n < 21) return "th";
    switch (n % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  };

  return `${day}${getOrdinal(day)} ${months[monthIndex]}`;
}
