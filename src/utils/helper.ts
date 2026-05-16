const locale = "vi-VN";

export const getCurrentDate = (date: Date = new Date()) => {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

export const getCurrentTime = (date: Date = new Date()) => {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

export const getWeekday = (dt: number): string => {
  const date = new Date(dt * 1000);

  return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(date);
};
