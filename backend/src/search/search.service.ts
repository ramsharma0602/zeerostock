import { Injectable, BadRequestException } from '@nestjs/common';
import { InventoryItem } from '../data/inventory.interface';
import { SearchQueryDto } from './dto/search.dto';
import inventoryData from '../data/inventory.data.json';

@Injectable()
export class SearchService {
  private readonly inventory: InventoryItem[] = inventoryData as InventoryItem[];

  search(query: SearchQueryDto) {
    const {
      q,
      category,
      priceRange,
      page,
      limit
    } = query;

    // Extract pagination safely
    const pageData = page ?? 1;
    const limitData = limit ?? 10;

    // Extract price range
    const min = priceRange?.minPrice;
    const max = priceRange?.maxPrice;

    //  Validation
    if (min !== undefined && max !== undefined && min > max) {
      throw new BadRequestException(
        'minPrice cannot be greater than maxPrice',
      );
    }

    if (page < 1 || limit < 1) {
      throw new BadRequestException(
        'page and limit must be greater than 0',
      );
    }

    // Filtering
    let filtered = this.inventory.filter((item) => {

      // Search by name
      if (q?.trim()) {
        const searchTerm = q.trim().toLowerCase();

        const searchableFields = [
          item.name,
          item.category,
          item.supplier,
          item.location,
          item.price.toString(),
          item.quantity.toString(),
        ];

        const matches = searchableFields.some((field) =>
          field.toLowerCase().includes(searchTerm),
        );

        if (!matches) return false;
      }

      //  Multi-category filter
      if (category?.length) {
        const categoryList = category.map(c => c.toLowerCase());
        if (!categoryList.includes(item.category.toLowerCase())) {
          return false;
        }
      }

      //  Min price
      if (min !== undefined && item.price < min) {
        return false;
      }

      // Max price
      if (max !== undefined && item.price > max) {
        return false;
      }

      return true;
    });

    // Total count
    const totalRows = filtered.length;

    // Pagination calculation
    const totalPages = Math.ceil(totalRows / limitData);
    const start = (pageData - 1) * limitData;
    const end = start + limitData;

    const paginatedData = filtered.slice(start, end);

    const nextCursor = pageData < totalPages ? `page_${pageData + 1}` : null;
    const prevCursor = pageData > 1 ? `page_${pageData - 1}` : null;

    return {
      success: true,
      data: paginatedData,
      pagination: {
        page,
        limitData,
        totalRows,
        totalPages,
        nextCursor,
        prevCursor,
      },
    };
  }

  getCategories(): string[] {
    const categories = [...new Set(this.inventory.map((item) => item.category))];
    return categories.sort();
  }
}
