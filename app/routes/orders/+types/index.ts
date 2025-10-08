import type { LoaderFunctionArgs } from 'react-router';
import type { Order } from '~/lib/supabase';

export namespace Route {
  export type LoaderArgs = LoaderFunctionArgs;

  export interface ComponentProps {
    loaderData: {
      orders: Order[];
      user: { id: string; email: string } | null;
    };
  }
}
