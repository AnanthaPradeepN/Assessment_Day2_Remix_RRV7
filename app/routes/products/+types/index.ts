import type { LoaderFunctionArgs } from 'react-router';
import type { Product } from '~/lib/supabase';

export namespace Route {
  export type LoaderArgs = LoaderFunctionArgs;

  export interface ComponentProps {
    loaderData: {
      products: Product[];
      categories: string[];
    };
  }
}
