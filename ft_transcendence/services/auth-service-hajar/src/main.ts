
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
// Type that gives access to the Express settings.
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
// Key strength check.
import { assertStrongInternalKey } from './config/check-secrets';
import cookieParser from 'cookie-parser';

import { PrismaService } from './prisma/prisma.service.js';


async function bootstrap() {
  // SEC-05: stop at startup if the internal key is weak.
  assertStrongInternalKey(process.env.INTERNAL_API_KEY);

  // Express version of the app, needed for the next line.
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // SEC-06: nginx is in front of us, so read the real client IP from its header.
  app.set('trust proxy', 1);

  app.enableCors({
    origin: 'http://localhost:3000',
    credentials: true,
  });

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const prisma = app.get(PrismaService);
  // await seedAdmin(prisma);
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
