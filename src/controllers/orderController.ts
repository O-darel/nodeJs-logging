import { Request, Response } from 'express';
import { OrderService } from '../services/orderService';

const orderService = new OrderService();

export const createOrder = async (req: Request, res: Response) => {
    try {
        const order = await orderService.createOrder(req.body);
        return res.status(201).json(order);
    } catch (error) {
        return res.status(500).json({ error: 'Failed to create order' });
    }
};

export const getOrders = async (req: Request, res: Response) => {
    try {
        const orders = await orderService.getAllOrders();
        return res.status(200).json(orders);
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch orders' });
    }
};
