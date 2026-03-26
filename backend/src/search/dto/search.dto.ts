import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray, ValidateNested, IsNumber, Min, IsInt } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class PriceRangeDto {

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ example: 1000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;
}

export class PaginationDto {
  @ApiPropertyOptional({ example: 1, description: 'Current page number' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 10, description: 'Records per page' })
  @IsOptional()
  @Type(() => Number) 
  @IsInt()
  @Min(1)
  limit?: number;

  @ApiPropertyOptional({ example: 100, description: 'Total records', required: false })
  @IsOptional()
  @Type(() => Number)   
  @IsInt()
  totalRows?: number;

  @ApiPropertyOptional({ example: 10, description: 'Total pages', required: false })
  @IsOptional()
  @Type(() => Number)  
  @IsInt()
  totalPages?: number;

  @ApiPropertyOptional({ example: 'cursor_123', description: 'Cursor for next page', required: false })
  @IsOptional()
  @IsString()
  nextCursor?: string;

  @ApiPropertyOptional({ example: 'cursor_122', description: 'Cursor for previous page', required: false })
  @IsOptional()
  @IsString()
  prevCursor?: string;
}

export class SearchQueryDto {

  @ApiPropertyOptional({
    description: 'Search keyword',
    example: 'steel pipe'
  })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({
    description: 'Category filter (multiple)',
    example: ['Construction', 'Electrical'],
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    return value;
  })
  category?: string[];

  @ApiPropertyOptional({
    description: 'Price range object',
    type: PriceRangeDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PriceRangeDto)
  priceRange?: PriceRangeDto;


  // FLAT pagination
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;

}