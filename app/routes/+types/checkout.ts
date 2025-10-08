import type { LoaderFunctionArgs, ActionFunctionArgs } from 'react-router';

export namespace Route {
  export type LoaderArgs = LoaderFunctionArgs;
  export type ActionArgs = ActionFunctionArgs;

  export interface ComponentProps {
    loaderData: {
      cartItems: {
        id: string;
        quantity: number;
        product: {
          id: string;
          name: string;
          image_url: string;
          price: number;
        };
      }[];
      total: number;
      user: { id: string; email: string };
    };
    actionData?: { error?: string };
  }
}
