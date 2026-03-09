import { ObjectType, Field, Int, Float, InputType } from '@nestjs/graphql';
import { UserType } from '../users/user.type';
import { RestaurantType, MenuItemType } from '../restaurants/restaurant.type';

@ObjectType()
export class OrderItemType {
  @Field(() => Int) id: number;
  @Field(() => Int) quantity: number;
  @Field(() => Float) price: number;
  @Field(() => MenuItemType) menuItem: MenuItemType;
}

@ObjectType()
export class OrderType {
  @Field(() => Int) id: number;
  @Field() status: string;
  @Field(() => Float) totalAmount: number;
  @Field(() => UserType) user: UserType;
  @Field(() => RestaurantType) restaurant: RestaurantType;
  @Field(() => [OrderItemType]) items: OrderItemType[];
  @Field() createdAt: Date;
  @Field() updatedAt: Date;
}

@InputType()
export class OrderItemInput {
  @Field(() => Int) menuItemId: number;
  @Field(() => Int) quantity: number;
}

@InputType()
export class CreateOrderInput {
  @Field(() => Int) restaurantId: number;
  @Field(() => [OrderItemInput]) items: OrderItemInput[];
  @Field(() => Int, { nullable: true }) paymentId?: number;
}
