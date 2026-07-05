import { Ticket } from './Ticket.js';

export type AppSchema = {
  Ticket: Ticket;
};

/** Backwards-compatible alias retained for existing service imports. */
export type BlankAppSchema = AppSchema;

export const schema = [Ticket];
