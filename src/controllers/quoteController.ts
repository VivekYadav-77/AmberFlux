import type { NextFunction, Request, Response } from "express";
import { QuoteService } from "../services/quoteService";
import type { QuoteQueryInput } from "../validators/quoteSchemas";

const service = new QuoteService();

export class QuoteController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.list(req.validatedQuery as QuoteQueryInput);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.getById(routeParam(req.params.id));
      res.json({ data: result });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.create(req.body);
      res.status(201).json({ data: result });
    } catch (error) {
      next(error);
    }
  }

  static async analyze(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.analyze(routeParam(req.params.id));
      res.json({ data: result });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.updateStatus(routeParam(req.params.id), req.body.status);
      res.json({ data: result });
    } catch (error) {
      next(error);
    }
  }
}

function routeParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value ?? "";
}
