import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
          field: issue.path.map(String).join("."),
          message: issue.message,
        }));
        res.status(400).json({
          success: false,
          error: "Dữ liệu không hợp lệ",
          details: errors,
        });
        return;
      }
      next(error);
    }
  };
}
