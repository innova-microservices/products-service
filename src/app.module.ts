import { Module } from '@nestjs/common';
import { ProductsModule } from './products/products.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        ProductsModule, 
        PrismaModule
    ],
})
export class AppModule { }
