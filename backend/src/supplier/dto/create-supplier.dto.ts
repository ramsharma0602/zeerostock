import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateSupplierDto {
  @ApiProperty({
    example: 'ABC Traders',
    description: 'Name of the supplier (only alphabets and spaces allowed)',
  })
  @IsNotEmpty({ message: 'Name is required' })
  @IsString({ message: 'Name must be a string' })
  @Length(2, 100, { message: 'Name must be between 2 and 100 characters' })
  @Matches(/^[a-zA-Z\s]+$/, {
    message: 'Name can only contain alphabets and spaces',
  })
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiProperty({
    example: 'Mumbai',
    description: 'City of the supplier (only alphabets and spaces allowed)',
  })
  @IsNotEmpty({ message: 'City is required' })
  @IsString({ message: 'City must be a string' })
  @Length(2, 100, { message: 'City must be between 2 and 100 characters' })
  @Matches(/^[a-zA-Z\s]+$/, {
    message: 'City can only contain alphabets and spaces',
  })
  @Transform(({ value }) => value?.trim())
  city: string;
}