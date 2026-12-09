import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { JwtModule } from '@nestjs/jwt';
import type { Request } from 'express';
import { GatewayAuthGuard } from './auth/gateway-auth.guard';
import { CompositionController } from './composition.controller';
import { CompositionService } from './composition.service';
import { GatewayResolver } from './graphql/gateway.resolver';
import { ProxyController } from './proxy.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
      }),
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      context: ({ req }: { req: Request }) => ({ req }),
    }),
  ],
  // PENTING: CompositionController harus sebelum ProxyController
  controllers: [CompositionController, ProxyController],
  providers: [
    CompositionService,
    GatewayResolver,
    { provide: APP_GUARD, useClass: GatewayAuthGuard },
  ],
})
export class AppModule {}