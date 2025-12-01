export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: {
    id: number;
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: "Pending" | "Processing" | "Completed" | "Cancelled";
  date: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  totalOrders: number;
  lastOrderDate: string;
}

export const mockOrders: Order[] = [
  {
    id: "ORD-001",
    customerName: "Ahmed Khan",
    customerPhone: "+92 300 1234567",
    customerAddress: "123 Main Street, Karachi",
    items: [
      { id: 1, name: "Matcha Latte", quantity: 2, price: 450 },
      { id: 8, name: "Cappuccino", quantity: 1, price: 400 },
    ],
    total: 1300,
    status: "Pending",
    date: "2024-01-15T10:30:00",
    notes: "Extra hot please",
  },
  {
    id: "ORD-002",
    customerName: "Fatima Ali",
    customerPhone: "+92 301 2345678",
    customerAddress: "456 Coffee Avenue, Karachi",
    items: [
      { id: 4, name: "Caramel Frappe", quantity: 1, price: 550 },
      { id: 12, name: "Croissant Breakfast", quantity: 1, price: 650 },
    ],
    total: 1200,
    status: "Processing",
    date: "2024-01-15T11:15:00",
  },
  {
    id: "ORD-003",
    customerName: "Hassan Sheikh",
    customerPhone: "+92 302 3456789",
    customerAddress: "789 Brew Street, Karachi",
    items: [
      { id: 10, name: "Latte", quantity: 2, price: 450 },
      { id: 14, name: "Pancake Stack", quantity: 1, price: 750 },
    ],
    total: 1650,
    status: "Completed",
    date: "2024-01-14T14:20:00",
  },
  {
    id: "ORD-004",
    customerName: "Ayesha Malik",
    customerPhone: "+92 303 4567890",
    customerAddress: "321 Bean Road, Karachi",
    items: [
      { id: 2, name: "Iced Matcha", quantity: 1, price: 400 },
      { id: 6, name: "Vanilla Frappe", quantity: 1, price: 500 },
    ],
    total: 900,
    status: "Completed",
    date: "2024-01-14T16:45:00",
  },
  {
    id: "ORD-005",
    customerName: "Bilal Ahmad",
    customerPhone: "+92 304 5678901",
    customerAddress: "654 Roast Lane, Karachi",
    items: [
      { id: 7, name: "Espresso", quantity: 3, price: 250 },
      { id: 11, name: "Turkish Coffee", quantity: 1, price: 350 },
    ],
    total: 1100,
    status: "Cancelled",
    date: "2024-01-13T09:00:00",
    notes: "Customer requested cancellation",
  },
  {
    id: "ORD-006",
    customerName: "Sara Iqbal",
    customerPhone: "+92 305 6789012",
    customerAddress: "987 Grind Street, Karachi",
    items: [
      { id: 13, name: "Full English Breakfast", quantity: 1, price: 850 },
      { id: 8, name: "Cappuccino", quantity: 2, price: 400 },
    ],
    total: 1650,
    status: "Pending",
    date: "2024-01-15T12:00:00",
  },
];

export const mockCustomers: Customer[] = [
  {
    id: "CUST-001",
    name: "Ahmed Khan",
    email: "ahmed.khan@email.com",
    phone: "+92 300 1234567",
    address: "123 Main Street, Karachi",
    totalOrders: 5,
    lastOrderDate: "2024-01-15T10:30:00",
  },
  {
    id: "CUST-002",
    name: "Fatima Ali",
    email: "fatima.ali@email.com",
    phone: "+92 301 2345678",
    address: "456 Coffee Avenue, Karachi",
    totalOrders: 3,
    lastOrderDate: "2024-01-15T11:15:00",
  },
  {
    id: "CUST-003",
    name: "Hassan Sheikh",
    email: "hassan.sheikh@email.com",
    phone: "+92 302 3456789",
    address: "789 Brew Street, Karachi",
    totalOrders: 8,
    lastOrderDate: "2024-01-14T14:20:00",
  },
  {
    id: "CUST-004",
    name: "Ayesha Malik",
    email: "ayesha.malik@email.com",
    phone: "+92 303 4567890",
    address: "321 Bean Road, Karachi",
    totalOrders: 2,
    lastOrderDate: "2024-01-14T16:45:00",
  },
  {
    id: "CUST-005",
    name: "Bilal Ahmad",
    email: "bilal.ahmad@email.com",
    phone: "+92 304 5678901",
    address: "654 Roast Lane, Karachi",
    totalOrders: 4,
    lastOrderDate: "2024-01-13T09:00:00",
  },
  {
    id: "CUST-006",
    name: "Sara Iqbal",
    email: "sara.iqbal@email.com",
    phone: "+92 305 6789012",
    address: "987 Grind Street, Karachi",
    totalOrders: 6,
    lastOrderDate: "2024-01-15T12:00:00",
  },
];

