import { Order } from '../utils/masking';
import { v4 as uuidv4 } from 'uuid';

export class OrderService {
    private orders: Order[] = [];

    async createOrder(orderData: Partial<Order>): Promise<Order> {
        // Simulate some async work
        await new Promise((resolve) => setTimeout(resolve, 50));

        const newOrder: Order = {
            id: uuidv4(),
            userId: orderData.userId || 'anonymous',
            items: orderData.items || [],
            totalAmount: orderData.totalAmount || 0,
            cardNumber: orderData.cardNumber,
            status: 'PENDING',
            createdAt: new Date(),
        };

        this.orders.push(newOrder);
        return newOrder;
    }

    async getAllOrders(): Promise<Order[]> {
        return this.orders;
    }
}
