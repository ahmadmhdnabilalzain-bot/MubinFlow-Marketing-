// The contract's client and job number patterns (marketing-product-job.ts),
// for the tools that run without it; job-numbers-long.test.mjs holds the
// two to each other. Both numbers grow past their padding.
export const CLIENT_NUMBER = 'C-\\d{4,}';
export const JOB_NUMBER = `${CLIENT_NUMBER}-J\\d{3,}`;
