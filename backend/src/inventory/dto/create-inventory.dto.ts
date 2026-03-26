import { IsInt, IsNotEmpty, Min, IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInventoryDto {
  @ApiProperty({
    example: 1,
    description: 'ID of the supplier (must exist in suppliers table)',
  })
  @IsInt({ message: 'Supplier ID must be an integer' })
  @Min(1, { message: 'Supplier ID must be greater than 0' })
  supplier_id: number;

  @ApiProperty({
    example: 'Steel Rod',
    description: 'Name of the product',
  })
  @IsNotEmpty({ message: 'Product name is required' })
  @IsString({ message: 'Product name must be a string' })
  product_name: string;

  @ApiProperty({
    example: 100,
    description: 'Quantity of the product (must be >= 0)',
  })
  @IsInt({ message: 'Quantity must be an integer' })
  @Min(0, { message: 'Quantity cannot be negative' })
  quantity: number;

  @ApiProperty({
    example: 500,
    description: 'Price per unit (must be > 0)',
  })
  @IsNumber({}, { message: 'Price must be a number' })
  @Min(1, { message: 'Price must be greater than 0' })
  price: number;
}