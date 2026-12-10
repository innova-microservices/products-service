import { ConflictException, NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { handlePrismaError, isPrismaError } from './prisma-error.util.js';

const prismaError = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('error', {
        code,
        clientVersion: 'test',
    });

describe('isPrismaError', () => {
    it('matches known Prisma errors, optionally by code', () => {
        expect(isPrismaError(prismaError('P2002'))).toBe(true);
        expect(isPrismaError(prismaError('P2002'), 'P2002')).toBe(true);
        expect(isPrismaError(prismaError('P2002'), 'P2025')).toBe(false);
        expect(isPrismaError(new Error('boom'))).toBe(false);
    });
});

describe('handlePrismaError', () => {
    const messages = { notFound: 'no existe', conflict: 'duplicado' };

    it('maps P2025 to NotFoundException and P2002 to ConflictException', () => {
        expect(() => handlePrismaError(prismaError('P2025'), messages)).toThrow(
            new NotFoundException('no existe'),
        );
        expect(() => handlePrismaError(prismaError('P2002'), messages)).toThrow(
            new ConflictException('duplicado'),
        );
    });

    it('rethrows the original error when there is no message for its code', () => {
        const error = prismaError('P2025');
        expect(() => handlePrismaError(error, { conflict: 'duplicado' })).toThrow(
            error,
        );
    });

    it('rethrows unknown errors unchanged', () => {
        const error = new Error('boom');
        expect(() => handlePrismaError(error, messages)).toThrow(error);
    });
});
