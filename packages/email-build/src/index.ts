export { emailSchema, parseEmail, blockSchema } from "./spec";
export type { EmailSpec, EmailParsed, Block } from "./spec";
export { tokensFrom, readableOn, type Tokens } from "./tokens";
export { compile } from "./compile";
export { renderEmail, type Rendered } from "./render";
export { checkEmail, failures, type Finding } from "./check";
