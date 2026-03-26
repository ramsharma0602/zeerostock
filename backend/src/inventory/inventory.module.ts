import { Module } from '@nestjs/common';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { Inventory } from './entities/inventory.entity';
import { Supplier } from 'src/supplier/entities/suppliers.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Inventory, Supplier])],
  controllers: [InventoryController],
  providers: [InventoryService],
})
export class InventoryModule { }