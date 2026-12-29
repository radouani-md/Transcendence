import { Module } from '@nestjs/common';
import { ApiKeyModule } from '../api-key/api-key.module.js';
import { ProductModule } from '../product/product.module.js';
import { PublicProductController } from './public-product.controller.js';
import { ThrottlerModule } from '@nestjs/throttler';


@Module({
  imports: [
    ApiKeyModule,
    ProductModule,
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 60 }],
      errorMessage: 'Too many requests, please try again later',
    }),
  ],
  controllers: [PublicProductController],
})
export class PublicApiModule { }