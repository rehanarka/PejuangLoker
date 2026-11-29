import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule);
const config = app.get(ConfigService);

app.setGlobalPrefix('api/v1');

app.use(cookieParser());

app.use(
  (
    request: Request & { requestId?: string },
    response: Response,
    next: NextFunction,
  ) => {
    const requestId = request.header('x-request-id') ?? randomUUID();
    request.requestId = requestId;
    response.setHeader('x-request-id', requestId);
    next();
  },
);

app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: false,
    transformOptions: { enableImplicitConversion: false },
  }),
);

const origins = (config.get<string>('WEB_ORIGIN') ?? 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.enableCors({
  origin: origins,
  credentials: true,
});

app.getHttpAdapter().getInstance().set('trust proxy', 1);
app.enableShutdownHooks();

const port =
  config.get<number>('PORT') ?? config.get<number>('API_PORT') ?? 3001;
await app.listen(port);
