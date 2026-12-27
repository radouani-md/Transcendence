import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import { ProductModule } from './product/product.module.js';
import { ApiKeyModule } from './api-key/api-key.module.js';
import { PublicApiModule } from './public-api/public-api.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    ProductModule,
    ApiKeyModule,
    PublicApiModule
  ]
})
export class AppModule { }
