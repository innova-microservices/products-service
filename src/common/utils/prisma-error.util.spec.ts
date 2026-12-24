import { RpcException } from '@nestjs/microservices';
import { describe, expect, it } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { handlePrismaError, isPrismaError } from './prisma-error.util.js';

const prismaError = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('error', {
        code,
        clientVersion: 'test',
    });

const catchError = (fn: () => unknown): unknown => {
    try {
        fn();
    } catch (error) {
        return error;
    }
    return undefined;
};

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

    it('maps P2025 to a 404 RpcException and P2002 to a 409 one', () => {
        const cases = [
            ['P2025', { statusCode: 404, message: 'no existe' }],
            ['P2002', { statusCode: 409, message: 'duplicado' }],
        ] as const;

        for (const [code, expected] of cases) {
            const error = catchError(() =>
                handlePrismaError(prismaError(code), messages),
            );
            expect(error).toBeInstanceOf(RpcException);
            expect(error).toHaveProperty('error', expected);
        }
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
