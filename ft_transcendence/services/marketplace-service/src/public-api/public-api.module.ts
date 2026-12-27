import { Module } from '@nestjs/common';
import { ApiKeyModule } from '../api-key/api-key.module.js';
import { ProductModule } from '../product/product.module.js';
import { PublicProductController } from './public-product.controller.js';

@Module({
  imports: [ApiKeyModule, ProductModule],
  controllers: [PublicProductController],
})
export class PublicApiModule {}