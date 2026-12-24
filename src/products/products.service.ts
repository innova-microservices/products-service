import { HttpStatus, Injectable } from '@nestjs/common';
import type { Product } from '../generated/prisma/client.js';
import { handlePrismaError } from '../common/utils/prisma-error.util.js';
import { resolveSlug } from '../common/utils/slug.util.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { RpcException } from '@nestjs/microservices';

const SLUG_CONFLICT_MESSAGE = 'El slug del producto ya está en uso';
const notFoundMessage = (id: string) => `Producto con id #${id} no encontrado`;

@Injectable()
export class ProductsService {
    constructor(private readonly prisma: PrismaService) { }

    async create({ slug, ...data }: CreateProductDto): Promise<{ message: string; }> {
        try {
            await this.prisma.product.create({
                data: { ...data, slug: resolveSlug(slug, data.name) },
            });
        } catch (error) {
            handlePrismaError(error, { conflict: SLUG_CONFLICT_MESSAGE });
        }

        return { message: 'Producto creado exitosamente' };
    }

    async findAll() {

        const products = await this.prisma.product.findMany();

        return {
            products
        };
    }

    async findOne(id: string): Promise<Product> {
        const product = await this.prisma.product.findUnique({ where: { id } });

        if (!product) {
            throw new RpcException({
                statusCode: HttpStatus.NOT_FOUND,
                message: notFoundMessage(id),
            });
        }

        return product;
    }

    async update(
        id: string,
        { slug, ...data }: UpdateProductDto,
    ): Promise<Product> {
        // El slug solo se recalcula si llega un slug o un nombre nuevo.
        const shouldUpdateSlug = slug !== undefined || data.name !== undefined;

        try {
            return await this.prisma.product.update({
                where: { id },
                data: {
                    ...data,
                    slug: shouldUpdateSlug ? resolveSlug(slug, data.name) : undefined,
                },
            });
        } catch (error) {
            handlePrismaError(error, {
                notFound: notFoundMessage(id),
                conflict: SLUG_CONFLICT_MESSAGE,
            });
        }
    }

    async remove(id: string): Promise<Product> {
        try {
            return await this.prisma.product.delete({ where: { id } });
        } catch (error) {
            handlePrismaError(error, { notFound: notFoundMessage(id) });
        }
    }
}
