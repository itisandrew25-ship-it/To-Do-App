import { Type } from 'class-transformer';
import { IsInt, IsPositive } from 'class-validator';

export class DeleteCompletedDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  userId: number;
}
