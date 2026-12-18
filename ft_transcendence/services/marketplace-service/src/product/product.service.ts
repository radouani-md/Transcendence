import { BadGatewayException, BadRequestException, ForbiddenException, Injectable, NotFoundException, UnsupportedMediaTypeException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { ProductDto, UpdateProductDto } from "./dtos/product.dto.js";
import { fileTypeFromFile } from 'file-type';
import { unlink } from "node:fs/promises";
import { join } from 'node:path';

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
        let fileBinary;
        if (file) {
            try {
                fileBinary = await fileTypeFromFile(file.path);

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
            }
        }
        const product = await this.prisma.listing.findUnique({
            where: { id: productId },
        })

        if (!product)
            throw new NotFoundException("The product deosn't exist");

        if (product?.sellerId !== userId)
            throw new ForbiddenException('you cannot delete product of someone else');

        if (title === undefined && price === undefined && !file)
            throw new BadRequestException('Try to Update atleast one element');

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
                const imagePath = join(process.cwd(), `./${oldMedia}`)
                unlinkSync(imagePath);
            } catch {
                throw new BadRequestException('<Custom>: The file is already removed from server')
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
        // console.log(`${product.media.length}`)
        try {
            const imagePath = join(process.cwd(), `./${product.imageUrl}`)
            unlinkSync(imagePath);

        } catch {
            return ({ message: "The product have already removed from the server" })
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


}


