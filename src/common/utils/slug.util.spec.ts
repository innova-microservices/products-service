import { RpcException } from '@nestjs/microservices';
import { describe, expect, it } from 'vitest';
import { createSlug, resolveSlug } from './slug.util.js';

describe('createSlug', () => {
    it('lowercases, strips accents and joins words with dashes', () => {
        expect(createSlug('  Café Molido Extra  ')).toBe('cafe-molido-extra');
    });

    it('collapses symbols and trims leading/trailing dashes', () => {
        expect(createSlug('--¡Hola, Mundo!--')).toBe('hola-mundo');
    });

    it('returns an empty string when nothing valid remains', () => {
        expect(createSlug('!!!')).toBe('');
    });
});

describe('resolveSlug', () => {
    it('uses the first candidate that produces a valid slug', () => {
        expect(resolveSlug('Mi Slug', 'Café molido')).toBe('mi-slug');
    });

    it('falls back to later candidates when earlier ones are empty or invalid', () => {
        expect(resolveSlug(undefined, 'Café molido')).toBe('cafe-molido');
        expect(resolveSlug('   ', 'Café molido')).toBe('cafe-molido');
        expect(resolveSlug('!!!', 'Café molido')).toBe('cafe-molido');
    });

    it('throws when no candidate produces a valid slug', () => {
        const resolve = () => resolveSlug('!!!', undefined);
        expect(resolve).toThrow(RpcException);
        expect(resolve).toThrow(
            expect.objectContaining({
                error: {
                    statusCode: 400,
                    message:
                        'No se pudo generar un slug válido a partir del slug o el nombre',
                },
            }),
        );
    });
});
