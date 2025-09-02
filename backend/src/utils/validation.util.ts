import Joi from 'joi';

export const validationSchemas = {
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  }),

  createRoom: Joi.object({
    number: Joi.string().required(),
    name: Joi.string().optional(),
    category: Joi.string().valid('STANDARD', 'SUPERIOR', 'SUITE', 'CHALET', 'APARTMENT').required(),
    maxOccupancy: Joi.number().integer().min(1).required(),
    description: Joi.string().optional(),
    amenities: Joi.array().items(Joi.string()).optional()
  }),

  createGuest: Joi.object({
    fullName: Joi.string().required(),
    email: Joi.string().email().optional(),
    cpf: Joi.string().optional(),
    rg: Joi.string().optional(),
    passport: Joi.string().optional(),
    birthDate: Joi.date().optional(),
    gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY').optional(),
    phone: Joi.string().optional(),
    address: Joi.string().optional(),
    companyId: Joi.string().optional(),
    preferences: Joi.object().optional(),
    notes: Joi.string().optional()
  }),

  createReservation: Joi.object({
    guestId: Joi.string().required(),
    roomId: Joi.string().required(),
    ratePlanId: Joi.string().optional(),
    checkInDate: Joi.date().required(),
    checkOutDate: Joi.date().greater(Joi.ref('checkInDate')).required(),
    adultsCount: Joi.number().integer().min(1).required(),
    childrenCount: Joi.number().integer().min(0).default(0),
    totalAmount: Joi.number().positive().required(),
    salesChannel: Joi.string().valid(
      'WALK_IN', 'PHONE', 'WEBSITE', 'BOOKING_COM', 
      'AIRBNB', 'EXPEDIA', 'CORPORATE', 'AGENT', 'OTHER'
    ).required(),
    vehiclePlate: Joi.string().optional(),
    observations: Joi.string().optional()
  }),

  addCharge: Joi.object({
    productId: Joi.string().optional(),
    quantity: Joi.number().integer().min(1).default(1),
    amount: Joi.number().positive().required(),
    description: Joi.string().required()
  }),

  addPayment: Joi.object({
    amount: Joi.number().positive().required(),
    paymentMethodId: Joi.string().required(),
    description: Joi.string().optional(),
    cashSessionId: Joi.string().optional()
  }),

  transferCharges: Joi.object({
    fromFolioId: Joi.string().required(),
    toFolioId: Joi.string().required(),
    transactionIds: Joi.array().items(Joi.string()).min(1).required()
  })
};

export const validateInput = (schema: Joi.ObjectSchema, data: any) => {
  const { error, value } = schema.validate(data);
  if (error) {
    throw new Error(error.details[0].message);
  }
  return value;
};