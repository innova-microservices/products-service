import { HttpStatus } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Prisma } from '../../generated/prisma/client.js';

/** Códigos de error de Prisma que la aplicación traduce a errores RPC. */
export const PrismaErrorCode = {
    UniqueConstraintViolation: 'P2002',
    RecordNotFound: 'P2025',
} as const;

export type PrismaErrorCode =
    (typeof PrismaErrorCode)[keyof typeof PrismaErrorCode];

/**
 * Type guard genérico para errores conocidos de Prisma.
 * Sin `code` comprueba solo el tipo; con `code` además estrecha `error.code`
 * al literal recibido.
 */
export function isPrismaError<TCode extends string = string>(
    error: unknown,
    code?: TCode,
): error is Prisma.PrismaClientKnownRequestError & { code: TCode } {
    return (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (code === undefined || error.code === code)
    );
}

export interface PrismaErrorMessages {
    /** Mensaje para P2025 (registro no encontrado). Si falta, se relanza. */
    notFound?: string;
    /** Mensaje para P2002 (restricción única). Si falta, se relanza. */
    conflict?: string;
}

/**
 * Traduce errores conocidos de Prisma a `RpcException` con la forma
 * `{ statusCode, message }` y relanza cualquier otro error sin modificarlo.
 */
export function handlePrismaError(
    error: unknown,
    { notFound, conflict }: PrismaErrorMessages,
): never {
    if (notFound && isPrismaError(error, PrismaErrorCode.RecordNotFound)) {
        throw new RpcException({
            statusCode: HttpStatus.NOT_FOUND,
            message: notFound,
        });
    }
    if (
        conflict &&
        isPrismaError(error, PrismaErrorCode.UniqueConstraintViolation)
    ) {
        throw new RpcException({
            statusCode: HttpStatus.CONFLICT,
            message: conflict,
        });
    }
    throw error;
}
