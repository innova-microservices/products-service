import { Controller } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { MessagePattern, Payload } from '@nestjs/microservices';


@Controller()
export class ProductsController {
    constructor(private readonly productsService: ProductsService) { }

    @MessagePattern('products.create')
    create(@Payload() createProductDto: CreateProductDto) {
        return this.productsService.create(createProductDto);
    }

    @MessagePattern('products.findAll')
    findAll() {
        return this.productsService.findAll();
    }

    @MessagePattern('products.findOne')
    findOne(@Payload() id: string) {
        return this.productsService.findOne(id);
    }

    @MessagePattern('products.update')
    update(
        @Payload('id') id: string,
        @Payload('updateProductDto') updateProductDto: UpdateProductDto,
        // @Payload() payload: { id: string, updateProductDto: UpdateProductDto }
    ) {
        return this.productsService.update(id, updateProductDto);
    }

    @MessagePattern('products.remove')
    remove(@Payload() id: string) {
        return this.productsService.remove(id);
    }
}
