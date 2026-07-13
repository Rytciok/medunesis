export type FloweringSource = {
  name: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
};

export const floweringCalendar: FloweringSource[] = [
  { name: "gluosniai", startMonth: 3, startDay: 1, endMonth: 4, endDay: 30 },
  { name: "kiaulpienės", startMonth: 4, startDay: 20, endMonth: 5, endDay: 31 },
  { name: "rapsai", startMonth: 5, startDay: 1, endMonth: 6, endDay: 20 },
  { name: "avietės", startMonth: 6, startDay: 1, endMonth: 6, endDay: 30 },
  { name: "liepos", startMonth: 6, startDay: 20, endMonth: 7, endDay: 31 },
  { name: "baltieji dobilai", startMonth: 6, startDay: 1, endMonth: 8, endDay: 31 },
  { name: "grikiai", startMonth: 7, startDay: 1, endMonth: 8, endDay: 31 },
  { name: "viržiai", startMonth: 8, startDay: 1, endMonth: 9, endDay: 30 }
];

function dayOfYear(month: number, day: number) {
  return Date.UTC(2024, month - 1, day) / 86400000;
}

export function getActiveFloweringSources(date = new Date()) {
  const today = dayOfYear(date.getMonth() + 1, date.getDate());
  return floweringCalendar.filter((source) => {
    const start = dayOfYear(source.startMonth, source.startDay);
    const end = dayOfYear(source.endMonth, source.endDay);
    return today >= start && today <= end;
  });
}
