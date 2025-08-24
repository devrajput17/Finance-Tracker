import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import hpp from 'hpp';
import xss from 'xss';
import YAML from 'yamljs';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// --- Security & parsers ---
app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(hpp()); // HTTP Parameter Pollution protection
app.use(compression());
app.use(morgan('dev'));

// Basic XSS sanitization for all string fields in body/query
app.use((req, _res, next) => {
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (typeof v === 'string') {
        // strip scripts using xss library
        obj[k] = xss(v, { stripIgnoreTag: true, whiteList: {} });
      } else if (typeof v === 'object') {
        sanitize(v);
      }
    }
  };
  sanitize(req.body);
  sanitize(req.query);
  next();
});

// --- Swagger docs ---
const openapi = YAML.load(new URL('./docs/openapi.yaml', import.meta.url));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));

// --- Routes ---
app.use('/api', routes);

// --- 404 & Error handler ---
app.use(notFound);
app.use(errorHandler);

export default app;
