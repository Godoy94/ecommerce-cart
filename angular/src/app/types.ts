export interface RawProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  thumbnail: string;
  images: string[];
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  compareAt: number | null;
  discountPercentage: number;
  rating: number;
  stock: number;
  thumbnail: string;
  images: string[];
}

export interface CartItem {
  productId: number;
  title: string;
  price: number;
  thumbnail: string;
  stock: number;
  quantity: number;
}

export interface CheckoutInput {
  name: string;
  email: string;
  cpf: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  payment: string;
}

export interface Order {
  code: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  customer: CheckoutInput;
}
