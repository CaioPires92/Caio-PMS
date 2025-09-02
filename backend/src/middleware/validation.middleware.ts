import { Request, Response, NextFunction } from 'express';
import { validationSchemas, validateInput } from '../utils/validation.util';
import { responseUtil } from '../utils/response.util';

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  try {
    req.body = validateInput(validationSchemas.login, req.body);
    next();
  } catch (error) {
    responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
  }
};

export const validateCreateRoom = (req: Request, res: Response, next: NextFunction) => {
  try {
    req.body = validateInput(validationSchemas.createRoom, req.body);
    next();
  } catch (error) {
    responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
  }
};

export const validateCreateGuest = (req: Request, res: Response, next: NextFunction) => {
  try {
    req.body = validateInput(validationSchemas.createGuest, req.body);
    next();
  } catch (error) {
    responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
  }
};

export const validateCreateReservation = (req: Request, res: Response, next: NextFunction) => {
  try {
    req.body = validateInput(validationSchemas.createReservation, req.body);
    next();
  } catch (error) {
    responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
  }
};

export const validateCharge = (req: Request, res: Response, next: NextFunction) => {
  try {
    req.body = validateInput(validationSchemas.addCharge, req.body);
    next();
  } catch (error) {
    responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
  }
};

export const validatePayment = (req: Request, res: Response, next: NextFunction) => {
  try {
    req.body = validateInput(validationSchemas.addPayment, req.body);
    next();
  } catch (error) {
    responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
  }
};

export const validateTransferCharges = (req: Request, res: Response, next: NextFunction) => {
  try {
    req.body = validateInput(validationSchemas.transferCharges, req.body);
    next();
  } catch (error) {
    responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
  }
};