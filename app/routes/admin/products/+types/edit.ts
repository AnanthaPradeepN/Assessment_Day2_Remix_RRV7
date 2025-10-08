import type { LoaderFunctionArgs, ActionFunctionArgs } from 'react-router';

export namespace Route {
  export type LoaderArgs = LoaderFunctionArgs;
  export type ActionArgs = ActionFunctionArgs;

  export interface ComponentProps {
    loaderData: { product: any };
    actionData?: { error?: string };
  }
}
