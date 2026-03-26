import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Inventory } from '../../inventory/entities/inventory.entity';
@Entity('suppliers')
export class Supplier {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    city: string;

    @OneToMany(() => Inventory, (inventory) => inventory.supplier)
    inventory: Inventory[];
}