import type { LoaderFunctionArgs } from 'react-router';

export namespace Route {
  export type LoaderArgs = LoaderFunctionArgs;

  export interface ComponentProps {
    loaderData: {
      order: {
        id: string;
        created_at: string;
        status: string;
        shipping_address: string;
        total: number;
      };
      orderItems: {
        id: string;
        price: number;
        quantity: number;
        product: {
          id: string;
          name: string;
          image_url: string;
        };
      }[];
    };
  }
}
