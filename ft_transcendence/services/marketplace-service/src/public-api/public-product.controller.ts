import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiKeyGuard } from '../guards/api-key.guard.js';
import type { ApiKeyRequest } from '../guards/api-key.guard.js';
import { ProductService } from '../product/product.service.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageUploadOptions } from '../product/image-upload.js';
import { ProductDto } from '../product/dtos/product.dto.js';
import { unlink } from 'fs/promises';

@Controller('api/public/v1/products')
@UseGuards(ApiKeyGuard)
export class PublicProductController {
    constructor(private readonly productService: ProductService) { }

    @Get()
    list(@Query('cursor', new ParseIntPipe({ optional: true })) cursor?: number) {
        return this.productService.getPublicProducts(cursor);
    }

    @Get(':id')
    getOne(@Param('id', ParseIntPipe) id: number) {
        return this.productService.getPublicProduct(id);
    }

    @Post()
    @UseInterceptors(FileInterceptor('file', imageUploadOptions))
    create(
        @Body() body: ProductDto,
        @Req() request: ApiKeyRequest,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        if (!file) throw new BadRequestException('Image file is required');

        return this.productService.createPublicProduct(
            body, request.apiKey.ownerId, file,
        );
    }

    @Put(':id')
    @UseInterceptors(FileInterceptor('file', imageUploadOptions))
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: ProductDto,
        @Req() request: ApiKeyRequest,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        try {
            return await this.productService.updatePublicProduct(
                body, id, request.apiKey.ownerId, file,
            );
        } catch (error) {
            if (file) await unlink(file.path).catch(() => undefined);
            throw error;
        }
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number, @Req() request: ApiKeyRequest) {
        return this.productService.deleteProduct(id, request.apiKey.ownerId);
    }
}