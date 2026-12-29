import { castleAppointments } from "whiteout-survival-data";

export const appointmentNameOf = (id: string) =>
  castleAppointments().find(id)?.name ?? id;
