import {
    Controller, Get,
    Query,
    BadRequestException,
    HttpCode,
    HttpStatus,
    Post,
    Body
} from "@nestjs/common";
import { InventoryService } from "./inventory.service";
import { CreateInventoryDto } from "./dto/create-inventory.dto";
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";

@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
    constructor(
        private readonly inventoryService: InventoryService,
    ) { }

    // CREATE INVENTORY
    @Post('')
    @ApiOperation({
        summary: 'Create inventory item',
        description:
            'Adds a new inventory item for a supplier. supplier_id must exist, quantity ≥ 0, and price > 0.',
    })
    @ApiBody({
        type: CreateInventoryDto,
    })
    @ApiResponse({
        status: 201,
        description: 'Inventory created successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Validation failed (invalid input data)',
    })
    @ApiResponse({
        status: 404,
        description: 'Supplier not found',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    createInventory(@Body() dto: CreateInventoryDto) {
        return this.inventoryService.create(dto);
    }

    // GET ALL INVENTORY
    @Get('')
    @ApiOperation({
        summary: 'Get all inventory',
        description:
            'Fetches all inventory items along with their supplier details.',
    })
    @ApiResponse({
        status: 200,
        description: 'Inventory fetched successfully',
    })
    @ApiResponse({
        status: 200,
        description: 'No inventory data found',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    findAll() {
        return this.inventoryService.findAll();
    }


    @Get('grouped-by-supplier')
    @ApiOperation({
        summary: 'Get inventory grouped by supplier',
        description:
            'Returns all inventory grouped by supplier and sorted by total inventory value (quantity × price) in descending order.',
    })
    @ApiResponse({
        status: 200,
        description: 'Successfully fetched grouped inventory data',
    })
    @ApiResponse({
        status: 200,
        description: 'No grouped inventory data found',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    async getInventoryGroupedBySupplier() {
        return this.inventoryService.getInventoryGroupedBySupplier();
    }

}