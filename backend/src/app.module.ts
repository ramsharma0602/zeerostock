import { Module } from '@nestjs/common';
import { SearchModule } from './search/search.module';
import { InventoryModule } from './inventory/inventory.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupplierModule } from './supplier/supplier.module';

@Module({
  imports: [

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'test',
      database: 'inventory_db',
      autoLoadEntities: true,
      synchronize: true,
    }),
    SearchModule, InventoryModule, SupplierModule
  ],
})
export class AppModule { }
