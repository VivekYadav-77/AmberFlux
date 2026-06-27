declare namespace Express {
  export interface Request {
    id: string;
    validatedQuery?: unknown;
  }
}
