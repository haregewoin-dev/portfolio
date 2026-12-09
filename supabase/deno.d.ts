/// <reference types="https://deno.land/x/deno@v1.40.0/index.d.ts" />

declare namespace Deno {
  function serve(handler: (req: Request) => Response | Promise<Response>): Promise<void>;
  const env: {
    get(key: string): string | undefined;
  };
}
