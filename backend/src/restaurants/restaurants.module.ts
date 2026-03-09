import { Module } from '@nestjs/common';
import { RestaurantsResolver } from './restaurants.resolver';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  providers: [RestaurantsResolver],
})
export class RestaurantsModule {}
