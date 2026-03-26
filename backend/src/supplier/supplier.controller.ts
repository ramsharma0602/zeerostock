
import {
    Controller,
    Post,
    Body
} from "@nestjs/common";

import { ApiOperation, ApiBody, ApiResponse, ApiTags} from "@nestjs/swagger";
import { SupplierService } from "./supplier.service";
import { CreateSupplierDto } from "./dto/create-supplier.dto";

@ApiTags('Supplier')
@Controller('supplier')
export class SupplierController {
    constructor(
        private readonly supplierService: SupplierService,
    ) { }
    @Post()
    @ApiOperation({
        summary: 'Create a new supplier',
        description:
            'Creates a new supplier with name and city. Supplier name must be unique.',
    })
    @ApiBody({
        type: CreateSupplierDto,
    })
    @ApiResponse({
        status: 201,
        description: 'Supplier created successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Validation failed (invalid input)',
    })
    @ApiResponse({
        status: 409,
        description: 'Supplier already exists',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    create(@Body() dto: CreateSupplierDto) {
        return this.supplierService.create(dto);
    }



}