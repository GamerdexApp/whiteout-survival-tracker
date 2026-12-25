import { chiefOrders } from "whiteout-survival-data";

const { amount, windowSeconds } = chiefOrders().find("double-time")!.bonus!;

export const DOUBLE_TIME = {
  percent: amount,
  windowMinutes: windowSeconds! / 60,
};
