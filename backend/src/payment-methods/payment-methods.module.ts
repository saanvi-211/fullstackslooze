import { Module } from '@nestjs/common';
import { PaymentMethodsResolver } from './payment-methods.resolver';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  providers: [PaymentMethodsResolver],
})
export class PaymentMethodsModule {}
