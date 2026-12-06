import { seededHost } from "./kit";
import { connectorContract } from "./contracts/connector";
import { demoConnectorTests } from "./connector-demo";

connectorContract(async () => {
  const { host, client } = await seededHost();
  return { connector: host.ports.connector,
    worker: host.capabilities.worker, linker: host.capabilities.link,
    client, organic: "instagram", advertising: "meta-ads",
    holderConfirms: "tiktok", sign: host.test.connector.signCallback,
    now: host.test.clock.peek };
});
demoConnectorTests();
