/**
 * automationexercise.com always answers HTTP 200: the real status
 * lives in the JSON body as `responseCode`.
 */
export interface ApiEnvelope {
  responseCode: number;
  message?: string;
}

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
}

export interface Brand {
  id: number;
  brand: string;
}

export interface ProductsResponse extends ApiEnvelope {
  products: Product[];
}

export interface BrandsResponse extends ApiEnvelope {
  brands: Brand[];
}

export interface UserDetail {
  id: number;
  name: string;
  email: string;
  first_name: string;
  last_name: string;
  country: string;
  city: string;
  [key: string]: unknown;
}

export interface UserDetailResponse extends ApiEnvelope {
  user: UserDetail;
}
