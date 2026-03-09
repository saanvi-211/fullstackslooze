import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards, ForbiddenException, NotFoundException } from '@nestjs/common';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { OrderType, CreateOrderInput } from './order.type';

@Resolver()
export class OrdersResolver {
  constructor(private prisma: PrismaService) {}

  @Query(() => [OrderType])
  @UseGuards(GqlAuthGuard)
  async myOrders(@CurrentUser() user: any): Promise<OrderType[]> {
    return this.prisma.order.findMany({
      where: { userId: user.id },
      include: { user: true, restaurant: true, items: { include: { menuItem: true } } },
      orderBy: { createdAt: 'desc' },
    }) as any;
  }

  @Query(() => [OrderType])
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  async allOrders(@CurrentUser() user: any): Promise<OrderType[]> {
    // Re-BAC: only see orders from users in same country
    return this.prisma.order.findMany({
      where: { user: { country: user.country } },
      include: { user: true, restaurant: true, items: { include: { menuItem: true } } },
      orderBy: { createdAt: 'desc' },
    }) as any;
  }

  @Mutation(() => OrderType)
  @UseGuards(GqlAuthGuard)
  async createOrder(
    @Args('input') input: CreateOrderInput,
    @CurrentUser() user: any,
  ): Promise<OrderType> {
    // Validate restaurant is in user's country
    const restaurant = await this.prisma.restaurant.findFirst({
      where: { id: input.restaurantId, country: user.country },
    });
    if (!restaurant) throw new ForbiddenException('Restaurant not available in your country');

    // Calculate total
    let total = 0;
    const orderItems = [];
    for (const item of input.items) {
      const menuItem = await this.prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
      if (!menuItem) throw new NotFoundException(`Menu item ${item.menuItemId} not found`);
      const price = menuItem.price * item.quantity;
      total += price;
      orderItems.push({ menuItemId: item.menuItemId, quantity: item.quantity, price });
    }

    return this.prisma.order.create({
      data: {
        userId: user.id,
        restaurantId: input.restaurantId,
        totalAmount: total,
        status: 'CONFIRMED',
        paymentId: input.paymentId || null,
        items: { create: orderItems },
      },
      include: { user: true, restaurant: true, items: { include: { menuItem: true } } },
    }) as any;
  }

  @Mutation(() => OrderType)
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  async cancelOrder(
    @Args('id', { type: () => Int }) id: number,
    @CurrentUser() user: any,
  ): Promise<OrderType> {
    const order = await this.prisma.order.findFirst({
      where: { id, user: { country: user.country } },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.status === 'CANCELLED') throw new ForbiddenException('Order already cancelled');

    return this.prisma.order.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { user: true, restaurant: true, items: { include: { menuItem: true } } },
    }) as any;
  }

  @Mutation(() => OrderType)
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  async checkoutOrder(
    @Args('orderId', { type: () => Int }) orderId: number,
    @Args('paymentId', { type: () => Int }) paymentId: number,
    @CurrentUser() user: any,
  ): Promise<OrderType> {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, user: { country: user.country } },
    });
    if (!order) throw new NotFoundException('Order not found');

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'DELIVERED', paymentId },
      include: { user: true, restaurant: true, items: { include: { menuItem: true } } },
    }) as any;
  }
}
