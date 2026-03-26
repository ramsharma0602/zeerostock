import {
  Controller,
  Get,
  Query,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchQueryDto } from './dto/search.dto';

import { ApiTags } from '@nestjs/swagger';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) { }

  @Get('')
  @HttpCode(HttpStatus.OK)
  search(@Query() query: SearchQueryDto) {
    try {
      const results = this.searchService.search(query);
      return results;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('categories')
  @HttpCode(HttpStatus.OK)
  getCategories() {
    return {
      success: true,
      data: this.searchService.getCategories(),
    };
  }
}
