import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

export interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    isDeleted: boolean;
}

@Injectable()
export class ProductsService {
    private products: Product[] = [
        { id: 1, name: 'Laptop', description: 'Laptop de 15 pulgadas con 16GB de RAM', price: 1200, stock: 10, isDeleted: false },
        { id: 2, name: 'Mouse', description: 'Mouse inalámbrico ergonómico', price: 25, stock: 50, isDeleted: false },
        { id: 3, name: 'Teclado', description: 'Teclado mecánico retroiluminado', price: 80, stock: 30, isDeleted: false },
        { id: 4, name: 'Monitor', description: 'Monitor 27 pulgadas 4K', price: 350, stock: 15, isDeleted: false },
        { id: 5, name: 'Auriculares', description: 'Auriculares con cancelación de ruido', price: 150, stock: 20, isDeleted: false },
    ];

    create(createProductDto: CreateProductDto): Product {
        const nextId = this.products.length > 0
            ? Math.max(...this.products.map((p) => p.id)) + 1
            : 1;

        const newProduct: Product = {
            ...createProductDto,
            id: nextId,
            isDeleted: false,
        };

        this.products.push(newProduct);
        return newProduct;
    }

    findAll(): Product[] {
        return this.products.filter((p) => !p.isDeleted);
    }

    findOne(id: number): Product {
        const product = this.products.find((p) => p.id === id && !p.isDeleted);
        if (!product) {
            throw new NotFoundException(`Producto con id #${id} no encontrado`);
        }
        return product;
    }

    update(id: number, updateProductDto: UpdateProductDto): Product {
        const product = this.findOne(id);
        Object.assign(product, updateProductDto, { id });
        return product;
    }

    remove(id: number): Product {
        const product = this.findOne(id);
        product.isDeleted = true;
        return product;
    }
}
