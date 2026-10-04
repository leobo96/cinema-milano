import { createCinemasModule } from "#/lib/cinemas/server";

/** One instance per server process, shared by every server fn and API route. */
export const cinemas = createCinemasModule();
