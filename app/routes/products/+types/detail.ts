import type { LoaderFunctionArgs, ActionFunctionArgs } from 'react-router';
import type { Product } from '~/lib/supabase';

export namespace Route {
  export type LoaderArgs = LoaderFunctionArgs;
  export type ActionArgs = ActionFunctionArgs;

  export interface ComponentProps {
    loaderData: { product: Product };
    actionData?: { error?: string };
  }
}
