import { SetMetadata } from '@nestjs/common';

// Aturan akses per HTTP method.
// 'public' = tanpa login | [] = semua user yang login | ['admin'] = hanya role itu
// '*' = berlaku untuk method yang tidak disebut
export type AccessRules = Record<string, string[] | 'public'>;

export const Access = (rules: AccessRules) => SetMetadata('access', rules);