import { BadGatewayException, BadRequestException, ForbiddenException, Injectable, NotFoundException, UnsupportedMediaTypeException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { ProductDto, UpdateProductDto } from "./dtos/product.dto.js";
import { fileTypeFromFile } from 'file-type';
import { unlink } from "node:fs/promises";
import { join } from 'node:path';
import type { Listing } from '../generated/prisma/client.js';

import { unlinkSync } from "node:fs";

type UserInfo = {
    id: string;
    username: string;
    fullName: string;
};

@Injectable()
export class ProductService {
    constructor(private readonly prisma: PrismaService) { }

    private async getUsersByIds(userIds: string[]) {

        if (userIds.length === 0)
            return [];

        const url = "http://auth-service-hajar:3000/auth/users/batch";

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userIds })
        });

        if (!response.ok)
            throw new BadGatewayException("Failed to retrieve users");

        const users = await response.json();

        return users;
    }

    public async postProduct(productDto: ProductDto, userId: string, file: Express.Multer.File) {
        const allowedMimeTypes = [
            'image/png',
            'image/jpeg',
            'image/webp',
        ];

        const { title, price } = productDto;
        try {
            const fileBinary = await fileTypeFromFile(file.path);

            if (!fileBinary || !allowedMimeTypes.includes(fileBinary.mime)) {
                throw new UnsupportedMediaTypeException('Unknown file type');
            }
        }
        catch (error) {
            try {
                await unlink(file.path);
            } catch (deleteError) {
                console.error('Failed to delete file:', deleteError);
            }
            throw error;
        }

        const newProduct = await this.prisma.listing.create({
            data: {
                sellerId: userId,
                title,
                price,
                imageUrl: file.path
            }
        })
        return ({ newProduct });
    }

    public async getAllProduct(cursor: number | undefined, userId: string) {

        const limit = 10;

        const products = await this.prisma.listing.findMany({

            where: {
                ...(cursor !== undefined && {
                    id: { lt: cursor }
                })
            },
            take: limit + 1,

            orderBy: { id: 'desc' },
            include: {
                buyers: {
                    where: { buyerId: userId },
                    select: { buyerId: true },
                },
            },
        })


        const hasMoreProduct: boolean = products.length > limit;

        if (hasMoreProduct)
            products.pop();

        const nextCursor = hasMoreProduct ?
            products[limit - 1].id
            : null

        const ids: string[] = [];

        for (const product of products) {
            ids.push(product.sellerId);
        }
        const uniqueIds = new Set(ids);

        const userIds = [...uniqueIds];

        const users: UserInfo[] = await this.getUsersByIds(userIds);

        const userMap = new Map(
            users.map((user) => [user.id, user])
        );

        const newProduct = products.map((item) => {
            const user = userMap.get(item.sellerId);

            return ({
                ...item,
                isBought: item.buyers.length > 0,
                username: user?.username ?? "Unknown user",
                fullName: user?.fullName ?? "Unknown user"
            })
        });
        return ({ newProduct, hasMoreProduct, nextCursor });
    }



    public async updateProduct(updatePostDto: UpdateProductDto, productId: number, userId: string, file?: Express.Multer.File) {
        const { title, price } = updatePostDto;
        const allowedMimeTypes = [
            'image/png',
            'image/jpeg',
            'image/webp',
        ];

        if (file) {
            try {
                const fileBinary = await fileTypeFromFile(file.path);

                if (!fileBinary || !allowedMimeTypes.includes(fileBinary.mime)) {
                    throw new UnsupportedMediaTypeException('Unknown file type');
                }
            }
            catch (error) {
                try {
                    await unlink(file.path);
                } catch (deleteError) {
                    console.error('Failed to delete file:', deleteError);
                }
                throw error;
            }
        }

        const product = await this.prisma.listing.findUnique({
            where: { id: productId },
        })

        if (!product)
            throw new NotFoundException("The product doesn't exist");

        if (product.sellerId !== userId)
            throw new ForbiddenException('You cannot update the product of someone else');

        if (title === undefined && price === undefined && !file)
            throw new BadRequestException('Try to update at least one element');

        const oldMedia = product.imageUrl;

        const updatedProduct = await this.prisma.listing.update({
            where: {
                id: productId,
            },
            data: {
                ...(title !== undefined && { title }),
                ...(price !== undefined && { price }),
                ...(file && { imageUrl: file.path }),
            },
        })

        if (file && oldMedia) {
            try {
                unlinkSync(join(process.cwd(), oldMedia));
            } catch (deleteError) {
                console.error('Old image not found:', deleteError);
            }
        }

        return ({ updatedProduct });
    }

    public async deleteProduct(productId: number, userId: string) {

        const product = await this.prisma.listing.findUnique({
            where: { id: productId },
        })

        if (!product)
            throw new NotFoundException("The product deosn't exist");
        if (product?.sellerId !== userId)
            throw new ForbiddenException('You cannot delete product of someone else');

        const deleteProduct = await this.prisma.listing.delete({
            where: {
                id: productId
            }
        })
        try {
            const imagePath = join(process.cwd(), `./${product.imageUrl}`)
            unlinkSync(imagePath);

        } catch (deleteError) {
            console.error('Image not found:', deleteError);
        }

        return ({ message: "The product deleted successfully" })
    }

    async buyProduct(productId: number, buyerId: string) {
        const product = await this.prisma.listing.findUnique({
            where: { id: productId },
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        if (product.sellerId === buyerId) {
            throw new BadRequestException('You cannot buy your own product');
        }

        const productBuy = await this.prisma.productBuyer.upsert({
            where: {
                productId_buyerId: {
                    productId,
                    buyerId,
                },
            },
            update: {},
            create: {
                productId,
                buyerId,
            },
        });
        return ({ productBuy });
    }
    private toPublicProduct(product: Listing) {
        return {
            id: product.id,
            title: product.title,
            price: product.price.toFixed(2),
            imageUrl: `/${product.imageUrl}`,
            createdAt: product.createdAt,
        };
    }

    public async getPublicProducts(cursor?: number) {
        const limit = 10;

        const products = await this.prisma.listing.findMany({
            where: cursor !== undefined ? { id: { lt: cursor } } : {},
            take: limit + 1,
            orderBy: { id: 'desc' },
        });

        const hasMore = products.length > limit;
        if (hasMore) products.pop();

        return {
            data: products.map((product) => this.toPublicProduct(product)),
            nextCursor: hasMore ? products[products.length - 1].id : null,
        };
    }

    public async getPublicProduct(id: number) {
        const product = await this.prisma.listing.findUnique({ where: { id } });

        if (!product) throw new NotFoundException('Product not found');

        return this.toPublicProduct(product);
    }

    public async createPublicProduct(
        body: ProductDto, ownerId: string, file: Express.Multer.File,
    ) {
        const { newProduct } = await this.postProduct(body, ownerId, file);
        return this.toPublicProduct(newProduct);
    }

    public async updatePublicProduct(
        body: ProductDto, id: number, ownerId: string, file?: Express.Multer.File,
    ) {
        const { updatedProduct } = await this.updateProduct(body, id, ownerId, file);
        return this.toPublicProduct(updatedProduct);
    }

}


