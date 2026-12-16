export class DirectoryStore {
  constructor(ctx: unknown);
  fetch(request: Request): Promise<Response>;
}

declare const worker: {
  fetch(
    request: Request,
    env: {
      DIRECTORY: {
        idFromName(name: string): unknown;
        get(id: unknown): { fetch(request: Request): Promise<Response> };
      };
    },
  ): Promise<Response>;
};

export default worker;
