import { TodoStatus } from '@prisma/client';
import { IsEnum, IsInt, IsPositive } from 'class-validator';

export class BulkStatusDto {
  @IsInt()
  @IsPositive()
  userId: number;

  @IsEnum(TodoStatus)
  status: TodoStatus;
}
