export interface Order {
    id: string;
    userId: string;
    items: Array<{ id: string; name: string; price: number; quantity: number }>;
    totalAmount: number;
    cardNumber?: string; // Sensitive data for masking demonstration
    status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
    createdAt: Date;
}

export function maskSensitiveData(data: any): any {
    if (!data) return data;
    const masked = JSON.parse(JSON.stringify(data));

    const mask = (obj: any) => {
        for (const key in obj) {
            if (typeof obj[key] === 'object' && obj[key] !== null) {
                mask(obj[key]);
            } else if (key.toLowerCase().includes('cardnumber') || key.toLowerCase().includes('password')) {
                obj[key] = '**** **** **** ' + (String(obj[key]).slice(-4));
            }
        }
    };

    mask(masked);
    return masked;
}
