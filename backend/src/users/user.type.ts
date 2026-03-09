import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class UserType {
  @Field(() => Int) id: number;
  @Field() email: string;
  @Field() name: string;
  @Field() role: string;
  @Field() country: string;
  @Field() createdAt: Date;
}
