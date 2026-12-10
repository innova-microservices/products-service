import type { Prisma } from '../../generated/prisma/client.js';

export class CreateProductDto
    implements Omit<Prisma.ProductCreateInput, 'slug'>
{
    name: string;
    slug?: string;
    summary: string;
    description: string;
    stock: number;
    price: number;
    createdByUserId: string;
    createdByUserName: string;
}
