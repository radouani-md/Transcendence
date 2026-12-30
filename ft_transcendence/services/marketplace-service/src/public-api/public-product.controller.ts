import {
    BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe,
    Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
    ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiResponse, ApiSecurity, ApiTags,
} from '@nestjs/swagger';
import { unlink } from 'node:fs/promises';
import { ApiKeyGuard } from '../guards/api-key.guard.js';
import type { ApiKeyRequest } from '../guards/api-key.guard.js';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard.js';
import { ProductDto } from '../product/dtos/product.dto.js';
import { imageUploadOptions } from '../product/image-upload.js';
import { RemoveRejectedFileInterceptor } from '../product/remove-rejected-file.interceptor.js';
import { ProductService } from '../product/product.service.js';

// Describes the form for Swagger. POST and PUT both use it.
const productForm = (required: string[]) => ({
    schema: {
        type: 'object' as const,
        required,
        properties: {
            title: { type: 'string' as const, example: 'Raja jersey', maxLength: 30 },
            price: { type: 'number' as const, example: 250 },
            file: {
                type: 'string' as const,
                format: 'binary',
                description: 'JPG, PNG or WEBP, max 5 MB',
            },
        },
    },
});

@ApiTags('Products')
@ApiSecurity('api-key')
@ApiResponse({ status: 401, description: 'API key missing, wrong or revoked' })
@ApiResponse({ status: 429, description: 'Too many requests' })
@Controller('api/public/v1/products')
@UseGuards(ApiKeyGuard, ApiKeyThrottlerGuard)
export class PublicProductController {
    constructor(private readonly productService: ProductService) { }

    @Get()
    @ApiOperation({ summary: 'List products, 10 per page' })
    @ApiQuery({ name: 'cursor', required: false, type: Number })
    list(@Query('cursor', new ParseIntPipe({ optional: true })) cursor?: number) {
        return this.productService.getPublicProducts(cursor);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get one product' })
    @ApiResponse({ status: 404, description: 'Product not found' })
    getOne(@Param('id', ParseIntPipe) id: number) {
        return this.productService.getPublicProduct(id);
    }

    @Post()
    @UseInterceptors(RemoveRejectedFileInterceptor, FileInterceptor('file', imageUploadOptions))
    @ApiOperation({ summary: 'Create a product' })
    @ApiConsumes('multipart/form-data')
    @ApiBody(productForm(['title', 'price', 'file']))
    @ApiResponse({ status: 400, description: 'Invalid data or no image' })
    @ApiResponse({ status: 415, description: 'The file is not a real image' })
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
    @UseInterceptors(RemoveRejectedFileInterceptor, FileInterceptor('file', imageUploadOptions))
    @ApiOperation({ summary: 'Update your product. Without a file, the old image stays.' })
    @ApiConsumes('multipart/form-data', 'application/json')
    @ApiBody(productForm(['title', 'price']))
    @ApiResponse({ status: 400, description: 'Invalid data' })
    @ApiResponse({ status: 403, description: 'Not your product' })
    @ApiResponse({ status: 404, description: 'Product not found' })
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
            // Remove the new image if the update failed.
            if (file) await unlink(file.path).catch(() => undefined);
            throw error;
        }
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete your product' })
    @ApiResponse({ status: 403, description: 'Not your product' })
    @ApiResponse({ status: 404, description: 'Product not found' })
    remove(@Param('id', ParseIntPipe) id: number, @Req() request: ApiKeyRequest) {
        return this.productService.deleteProduct(id, request.apiKey.ownerId);
    }
}