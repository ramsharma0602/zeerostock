import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Supplier } from '../../supplier/entities/suppliers.entity';
@Entity('inventory')
export class Inventory {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    product_name: string;

    @Column()
    quantity: number;

    @Column('decimal')
    price: number;

    @ManyToOne(() => Supplier, (supplier) => supplier.inventory, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'supplier_id' })
    supplier: Supplier;
}