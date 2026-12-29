import formJson from './generated/form.json';

export type FormAxis = 'practice' | 'qualifying' | 'race' | 'gains' | 'finishing' | 'pitStops';
export type DriverForm = {
  id: string;
  starts: number;
  finishes: number;
  ranked: boolean;
  score: number;
  scores: Record<FormAxis, number | null>;
  facts: Record<FormAxis, number | null>;
};
export type CircuitForm = { since: number; races: number; drivers: DriverForm[] };

const form: Record<string, CircuitForm> = formJson;
export const formAt = (circuitId: string): CircuitForm | undefined => form[circuitId];
