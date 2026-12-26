# A made-up order's store, for the schema replay

The store `madeAwaitingBrief` (tools/lib/made-order.mjs) files: an
invented firm's brief waiting for the word. `tools/store-replay.test.mjs`
replays it under the current contract, so a schema tightened later cannot
break a record filed earlier. It is not remade when the maker changes.
