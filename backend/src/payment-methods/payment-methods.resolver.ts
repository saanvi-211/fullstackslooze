import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards, NotFoundException } from '@nestjs/common';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentMethodType, CreatePaymentMethodInput, UpdatePaymentMethodInput } from './payment-method.type';

@Resolver()
export class PaymentMethodsResolver {
  constructor(private prisma: PrismaService) {}

  @Query(() => [PaymentMethodType])
  @UseGuards(GqlAuthGuard)
  async myPaymentMethods(@CurrentUser() user: any): Promise<PaymentMethodType[]> {
    return this.prisma.paymentMethod.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    }) as any;
  }

  @Mutation(() => PaymentMethodType)
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async addPaymentMethod(
    @Args('input') input: CreatePaymentMethodInput,
    @CurrentUser() user: any,
  ): Promise<PaymentMethodType> {
    if (input.isDefault) {
      await this.prisma.paymentMethod.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }
    return this.prisma.paymentMethod.create({
      data: { ...input, userId: user.id },
    }) as any;
  }

  @Mutation(() => PaymentMethodType)
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async updatePaymentMethod(
    @Args('id', { type: () => Int }) id: number,
    @Args('input') input: UpdatePaymentMethodInput,
    @CurrentUser() user: any,
  ): Promise<PaymentMethodType> {
    const pm = await this.prisma.paymentMethod.findFirst({ where: { id, userId: user.id } });
    if (!pm) throw new NotFoundException('Payment method not found');
    if (input.isDefault) {
      await this.prisma.paymentMethod.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }
    return this.prisma.paymentMethod.update({ where: { id }, data: input }) as any;
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async deletePaymentMethod(
    @Args('id', { type: () => Int }) id: number,
    @CurrentUser() user: any,
  ): Promise<boolean> {
    const pm = await this.prisma.paymentMethod.findFirst({ where: { id, userId: user.id } });
    if (!pm) throw new NotFoundException('Payment method not found');
    await this.prisma.paymentMethod.delete({ where: { id } });
    return true;
  }
}
