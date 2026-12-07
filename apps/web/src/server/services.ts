// The product's services, from the host's kit.
import { kit } from "./host";
import type { Services } from "./kit";

export const services = async (): Promise<Services> =>
  (await kit()).services;
