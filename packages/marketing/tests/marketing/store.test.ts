import { marketingMemoryStore } from "../../src/marketing";
import { storeContract } from "./contracts/store";

storeContract(async () => marketingMemoryStore());
