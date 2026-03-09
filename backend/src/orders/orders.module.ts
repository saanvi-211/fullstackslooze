import { Module } from '@nestjs/common';
import { OrdersResolver } from './orders.resolver';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  providers: [OrdersResolver],
})
export class OrdersModule {}
