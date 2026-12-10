import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from './products.service.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('ProductsService', () => {
  const prisma = {
    product: {
      create: vi.fn(),
      delete: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };
  let service: ProductsService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(ProductsService);
  });

  it('creates a product with a slug generated from its name', async () => {
    prisma.product.create.mockResolvedValue({});

    await service.create({
      name: 'Café molido',
      summary: 'Café de origen',
      description: 'Tueste medio',
      stock: 5,
      price: 12,
      createdByUserId: 'user-1',
      createdByUserName: 'Ada',
    });

    expect(prisma.product.create).toHaveBeenCalledWith({
      data: {
        name: 'Café molido',
        summary: 'Café de origen',
        description: 'Tueste medio',
        stock: 5,
        price: 12,
        createdByUserId: 'user-1',
        createdByUserName: 'Ada',
        slug: 'cafe-molido',
      },
    });
  });

  it('turns a duplicate slug error into a conflict', async () => {
    prisma.product.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Duplicate slug', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(
      service.create({
        name: 'Café molido',
        summary: 'Café de origen',
        description: 'Tueste medio',
        stock: 5,
        price: 12,
        createdByUserId: 'user-1',
        createdByUserName: 'Ada',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('loads records through Prisma and passes string ids unchanged', async () => {
    const id = 'a0f89d51-97f9-4bf8-a099-5a6f1d05b4ab';
    prisma.product.findUnique.mockResolvedValue({ id });

    await service.findOne(id);

    expect(prisma.product.findUnique).toHaveBeenCalledWith({
      where: { id },
    });
  });

  it('updates through Prisma and regenerates the slug when the name changes', async () => {
    const id = 'a0f89d51-97f9-4bf8-a099-5a6f1d05b4ab';
    prisma.product.update.mockResolvedValue({ id });

    await service.update(id, { name: 'Café tostado' });

    expect(prisma.product.update).toHaveBeenCalledWith({
      where: { id },
      data: { name: 'Café tostado', slug: 'cafe-tostado' },
    });
  });

  it('falls back to the name when the given slug has no valid characters', async () => {
    const id = 'a0f89d51-97f9-4bf8-a099-5a6f1d05b4ab';
    prisma.product.update.mockResolvedValue({ id });

    await service.update(id, { name: 'Café tostado', slug: '!!!' });

    expect(prisma.product.update).toHaveBeenCalledWith({
      where: { id },
      data: { name: 'Café tostado', slug: 'cafe-tostado' },
    });
  });

  it('does not touch the slug when neither slug nor name are sent', async () => {
    const id = 'a0f89d51-97f9-4bf8-a099-5a6f1d05b4ab';
    prisma.product.update.mockResolvedValue({ id });

    await service.update(id, { stock: 3 });

    const { data } = prisma.product.update.mock.calls[0][0];
    expect(data).toEqual({ stock: 3 });
    expect(data.slug).toBeUndefined();
  });

  it('rejects an update whose slug cannot be generated', async () => {
    await expect(service.update('id', { slug: '!!!' })).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.product.update).not.toHaveBeenCalled();
  });

  it.each([
    ['P2025', NotFoundException],
    ['P2002', ConflictException],
  ])('maps Prisma error %s on update', async (code, expected) => {
    prisma.product.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('error', {
        code,
        clientVersion: 'test',
      }),
    );

    await expect(
      service.update('id', { name: 'Café tostado' }),
    ).rejects.toThrow(expected);
  });

  it('rethrows unknown errors unchanged', async () => {
    const error = new Error('boom');
    prisma.product.delete.mockRejectedValue(error);

    await expect(service.remove('id')).rejects.toBe(error);
  });

  it('lists and deletes products through Prisma', async () => {
    const id = 'a0f89d51-97f9-4bf8-a099-5a6f1d05b4ab';
    prisma.product.findMany.mockResolvedValue([]);
    prisma.product.delete.mockResolvedValue({ id });

    await service.findAll();
    await service.remove(id);

    expect(prisma.product.findMany).toHaveBeenCalledWith();
    expect(prisma.product.delete).toHaveBeenCalledWith({ where: { id } });
  });

  it('returns not found when Prisma cannot find a product', async () => {
    prisma.product.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
  });
});
