import { HttpStatus } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';

export function createSlug(value: string): string {
    return value
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Devuelve el primer slug válido generado a partir de los candidatos, en orden
 * (p. ej. el slug recibido y, como respaldo, el nombre).
 * Lanza `RpcException` (400) si ninguno produce un slug válido.
 */
export function resolveSlug(...candidates: Array<string | undefined>): string {
    for (const candidate of candidates) {
        const slug = candidate ? createSlug(candidate) : '';
        if (slug) return slug;
    }

    throw new RpcException({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'No se pudo generar un slug válido a partir del slug o el nombre',
    });
}
