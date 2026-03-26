import { Injectable, ConflictException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { Supplier } from './entities/suppliers.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
@Injectable()
export class SupplierService {

    constructor(
        @InjectRepository(Supplier)
        private readonly supplierRepo: Repository<Supplier>,
    ) { }

    async create(dto: CreateSupplierDto) {
        try {

            // Check duplicate supplier (case-insensitive)
            const existing = await this.supplierRepo
                .createQueryBuilder('s')
                .where('s.name = :name', { name: dto.name.trim() })
                .getOne();

            if (existing) {
                throw new ConflictException('Supplier already exists');
            }

            // Create entity
            const supplier = this.supplierRepo.create({
                name: dto.name.trim(),
                city: dto.city.trim(),
            });

            // Save to DB
            const savedSupplier = await this.supplierRepo.save(supplier);

            return {
                message: 'Supplier created successfully',
                data: savedSupplier,
            };
        } catch (error) {
            // Known errors
            if (
                error instanceof BadRequestException ||
                error instanceof ConflictException
            ) {
                throw error;
            }

            // Unexpected errors
            console.error('Create Supplier Error:', error?.message || error);

            throw new InternalServerErrorException(
                'Something went wrong while creating supplier',
            );
        }
    }
}