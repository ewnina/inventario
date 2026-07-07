
import { IconComponent } from '../../../shared/icon/icon.component';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AuthService } from '../../../auth/auth.service';
import { DataTableComponent } from '../../../ui/data-table/data-table.component';
import { TableColumn } from '../../../ui/data-table/table.model';

export interface Order {
  id: string;
  customer: string;
  product: string;
  amount: number;
  status: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [IconComponent, DataTableComponent],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private readonly authService = inject(AuthService);
  readonly user = this.authService.user$;

  
  // 1. Define your data
  orders: Order[] = [
    { id: 'ORD-7352', customer: 'Maria Garcia', product: 'Wireless Headphones', amount: 129.99, status: 'Completed' },
    { id: 'ORD-7351', customer: 'John Smith', product: 'Smart Watch Pro', amount: 249.00, status: 'Processing' },
    { id: 'ORD-7350', customer: 'Emily Chen', product: 'Laptop Stand', amount: 45.50, status: 'Completed' },
    { id: 'ORD-7349', customer: 'Robert Wilson', product: 'Mechanical Keyboard', amount: 89.99, status: 'Shipped' },
    { id: 'ORD-7348', customer: 'Sarah Johnson', product: 'USB-C Hub', amount: 34.99, status: 'Cancelled' },
    { id: 'ORD-7347', customer: 'David Brown', product: 'Webcam 4K', amount: 119.00, status: 'Shipped' },
    { id: 'ORD-7346', customer: 'Lisa Anderson', product: 'Monitor Light', amount: 54.99, status: 'Completed' },
    { id: 'ORD-7345', customer: 'James Taylor', product: 'Mouse Ergonomic', amount: 79.50, status: 'Processing' }
  ];

  // 2. Define your columns configuration
  orderColumns: TableColumn<Order>[] = [
    { key: 'id', label: 'Order ID', sortable: true, filterable: true },
    { key: 'customer', label: 'Customer', sortable: true, filterable: true },
    { key: 'product', label: 'Product', sortable: true, filterable: true },
    { key: 'amount', label: 'Amount', sortable: true, align: 'right', filterable: false }, // Numbers right-aligned, no filter
    { key: 'status', label: 'Status', sortable: true, filterable: true }
  ];

  onRowClicked(order: Order): void {
    console.log('Clicked row:', order.id);
    // You could open a detail modal here
  }

}