import { ObjectType, Field, Int, InputType } from '@nestjs/graphql';

@ObjectType()
export class PaymentMethodType {
  @Field(() => Int) id: number;
  @Field() type: string;
  @Field() label: string;
  @Field({ nullable: true }) last4?: string;
  @Field() isDefault: boolean;
  @Field(() => Int) userId: number;
  @Field() createdAt: Date;
}

@InputType()
export class CreatePaymentMethodInput {
  @Field() type: string;
  @Field() label: string;
  @Field({ nullable: true }) last4?: string;
  @Field({ defaultValue: false }) isDefault: boolean;
}

@InputType()
export class UpdatePaymentMethodInput {
  @Field({ nullable: true }) label?: string;
  @Field({ nullable: true }) isDefault?: boolean;
}
