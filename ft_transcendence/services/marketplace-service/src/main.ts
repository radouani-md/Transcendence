import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PublicApiModule } from './public-api/public-api.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true
    })
  )
  app.enableCors();
  app.useStaticAssets(join(process.cwd(), 'marketplace-upload'), {
    prefix: '/marketplace-upload/',
  });

  // Public API documentation
  const config = new DocumentBuilder()
    .setTitle('Touchline Public API')
    .setDescription('Manage marketplace products. Limit: 60 requests per minute per API key.')
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'api-key')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    include: [PublicApiModule],
  });
  SwaggerModule.setup('api/public/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();