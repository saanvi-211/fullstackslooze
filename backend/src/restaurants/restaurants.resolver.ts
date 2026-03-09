import { Resolver, Query, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { CurrentUser } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { RestaurantType, MenuItemType } from './restaurant.type';

@Resolver()
export class RestaurantsResolver {
  constructor(private prisma: PrismaService) {}

  @Query(() => [RestaurantType])
  @UseGuards(GqlAuthGuard)
  async restaurants(@CurrentUser() user: any): Promise<RestaurantType[]> {
    // Re-BAC: users only see restaurants in their country
    return this.prisma.restaurant.findMany({
      where: { country: user.country },
      include: { menuItems: true },
      orderBy: { rating: 'desc' },
    });
  }

  @Query(() => RestaurantType, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async restaurant(
    @Args('id', { type: () => Int }) id: number,
    @CurrentUser() user: any,
  ): Promise<RestaurantType> {
    const r = await this.prisma.restaurant.findFirst({
      where: { id, country: user.country },
      include: { menuItems: true },
    });
    return r;
  }
}
