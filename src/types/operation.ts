// types/operation.ts
export type OperationStatus =
  | "PLANNED"
  | "PICKING"
  | "LOADED"
  | "IN_EVENT"
  | "RETURNING"
  | "RECONCILE"
  | "CLOSED";

export const OP_STEPS: { key: OperationStatus; label: string; hint?: string }[] = [
  { key: "PLANNED",   label: "Planificado" },
  { key: "PICKING",   label: "Preparación / Picking", hint: "Genera guía de salida" },
  { key: "LOADED",    label: "Cargado & Despachado" },
  { key: "IN_EVENT",  label: "Evento en curso" },
  { key: "RETURNING", label: "Retorno a almacén", hint: "Genera guía de retorno" },
  { key: "RECONCILE", label: "Conciliación" },
  { key: "CLOSED",    label: "Cerrado" },
];
