import type { LoaderFunctionArgs, ActionFunctionArgs } from 'react-router';
import type { CartItem } from '~/lib/supabase';

export namespace Route {
  export type LoaderArgs = LoaderFunctionArgs;
  export type ActionArgs = ActionFunctionArgs;

  export interface ComponentProps {
    loaderData: {
      cartItems: (CartItem & { product: any })[];
      total: number;
      user: { id: string; email: string } | null;
    };
    actionData?: { error?: string; success?: boolean };
  }
}
