import { Injectable, BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { Inventory } from './entities/inventory.entity';
import { Supplier } from 'src/supplier/entities/suppliers.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
@Injectable()
export class InventoryService {

    constructor(

        @InjectRepository(Inventory)
        private readonly inventoryRepo: Repository<Inventory>,

        @InjectRepository(Supplier)
        private readonly supplierRepo: Repository<Supplier>,

    ) { }

    async create(dto: CreateInventoryDto) {
        try {

            // Check supplier existence
            const supplier = await this.supplierRepo.findOne({
                where: { id: dto.supplier_id },
            });

            if (!supplier) {
                throw new NotFoundException(
                    `Supplier with ID ${dto.supplier_id} not found`,
                );
            }

            // Create inventory entity
            const inventory = this.inventoryRepo.create({
                product_name: dto.product_name,
                quantity: dto.quantity,
                price: dto.price,
                supplier,
            });

            // Save to DB
            const savedInventory = await this.inventoryRepo.save(inventory);

            return {
                message: 'Inventory created successfully',
                data: savedInventory,
            };
        } catch (error) {
            //  Known errors (already handled)
            if (
                error instanceof BadRequestException ||
                error instanceof NotFoundException
            ) {
                throw error;
            }

            // Unexpected errors
            console.error('Create Inventory Error:', error);

            throw new InternalServerErrorException(
                'Something went wrong while creating inventory',
            );
        }
    }

    async findAll() {
        try {
            const data = await this.inventoryRepo.find({
                relations: ['supplier'],
                order: {
                    id: 'DESC',
                },
            });

            // ✅ Handle empty DB case
            if (!data || data.length === 0) {
                return {
                    message: 'No inventory data found',
                    data: [],
                };
            }

            // 📦 Group by supplier
            const grouped = data.reduce((acc, item) => {
                const supplierId = item.supplier?.id;

                if (!supplierId) return acc; // safety check

                if (!acc[supplierId]) {
                    acc[supplierId] = {
                        supplier: {
                            id: item.supplier.id,
                            name: item.supplier.name,
                            city: item.supplier.city,
                        },
                        inventory: [],
                    };
                }

                acc[supplierId].inventory.push({
                    id: item.id,
                    product_name: item.product_name,
                    quantity: item.quantity,
                    price: item.price,
                });

                return acc;
            }, {} as Record<number, any>);

            const result = Object.values(grouped);

            return {
                message: 'Inventory fetched successfully',
                data: result,
            };
        } catch (error) {
            console.error('Find All Inventory Error:', error?.message || error);

            throw new InternalServerErrorException(
                'Something went wrong while fetching inventory',
            );
        }
    }

    async getInventoryGroupedBySupplier() {
        try {
            const rawData = await this.inventoryRepo
                .createQueryBuilder('i')
                .innerJoin('i.supplier', 's')
                .select([
                    's.id AS supplier_id',
                    's.name AS supplier_name',
                    's.city AS supplier_city',
                    'i.id AS inventory_id',
                    'i.product_name AS product_name',
                    'i.quantity AS quantity',
                    'i.price AS price',
                    '(i.quantity * i.price) AS item_total',
                ])
                .orderBy('item_total', 'DESC')
                .getRawMany();

            // Handle empty data case
            if (!rawData || rawData.length === 0) {
                return {
                    message: 'No grouped inventory data found',
                    count: 0,
                    data: [],
                };
            }
            // Group by supplier + calculate total
            const grouped = rawData.reduce((acc, item) => {
                const supplierId = item.supplier_id;

                if (!acc[supplierId]) {
                    acc[supplierId] = {
                        supplier: {
                            id: item.supplier_id,
                            name: item.supplier_name,
                            city: item.supplier_city,
                        },
                        total_inventory_value: 0,
                        inventory: [],
                    };
                }

                acc[supplierId].inventory.push({
                    id: item.inventory_id,
                    product_name: item.product_name,
                    quantity: Number(item.quantity),
                    price: Number(item.price),
                    total: Number(item.item_total),
                });

                acc[supplierId].total_inventory_value += Number(item.item_total);

                return acc;
            }, {} as Record<number, any>);

            // Convert to array & sort by total value DESC
            const result = (Object.values(grouped) as any[]).sort(
                (a, b) => b.total_inventory_value - a.total_inventory_value,
            );

            return {
                message: 'Inventory grouped by supplier fetched successfully',
                data: result,
            };
        } catch (error) {
            console.error('Grouped Inventory Error:', error);

            throw new InternalServerErrorException(
                'Failed to fetch grouped inventory data',
            );
        }

    }

}