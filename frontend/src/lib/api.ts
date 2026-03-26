const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface InventoryItem {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  supplier: string;
  location: string;
}

export interface PriceRange {
  minPrice?: number;
  maxPrice?: number;
}


export interface SearchParams {
  q?: string;
  category?: string[];
  priceRange?: PriceRange;
  page?: number;
  limit?: number;
}

export interface PaginationResponse {
  page: number;
  limit: number;
  totalRows: number;
  totalPages: number;
}

export interface SearchResponse {
  success: boolean;
  data: InventoryItem[];
  pagination: PaginationResponse;
}

export async function searchInventory(
  params: SearchParams
): Promise<SearchResponse> {

  const query = new URLSearchParams();

  // Search
  if (params.q) {
    query.set('q', params.q);
  }

  // Multi-category
  if (params.category?.length) {
    params.category.forEach((cat) => {
      query.append('category', cat);
    });
  }

  // Price Range
  if (params.priceRange?.minPrice !== undefined) {
    query.set('priceRange[minPrice]', String(params.priceRange.minPrice));
  }

  if (params.priceRange?.maxPrice !== undefined) {
    query.set('priceRange[maxPrice]', String(params.priceRange.maxPrice));
  }

  // Pagination
  if (params?.page) {
    query.set('page', String(params.page));
  }

  if (params?.limit) {
    query.set('limit', String(params.limit));
  }

  // API call
  const res = await fetch(`${API_URL}/search?${query.toString()}`);

  if (!res.ok) {
    let message = 'Search failed';

    try {
      const err = await res.json();
      message = err?.message || message;
    } catch {
      // fallback if response is not JSON
      message = res.statusText || message;
    }

    throw new Error(message);
  }

  return res.json();
}

export async function getCategories(): Promise<string[]> {
  const res = await fetch(`${API_URL}/categories`);
  if (!res.ok) throw new Error('Failed to load categories');
  const data = await res.json();
  return data.data;
}
