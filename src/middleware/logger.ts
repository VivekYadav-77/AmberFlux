import pinoHttp from "pino-http";

export const logger = pinoHttp({
  customProps: (req) => ({
    requestId: req.id
  })
});
