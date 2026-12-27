// Prints each failure the moment its test or suite ends. Vitest's own
// report comes last, so a job cut at its limit lost every reason.
import type { Reporter, TestCase, TestModule, TestSuite } from
  "vitest/node";

type Failure = { message?: string; stack?: string };

/** The text printed for what failed, empty where nothing did. */
export function failureText(name: string,
  errors: readonly Failure[] = []): string {
  return errors.map((e) => `FAILED NOW ${name}\n`
    + `${e.stack ?? e.message ?? "no message"}\n`).join("");
}

export default class AtOnce implements Reporter {
  onTestCaseResult(test: TestCase) {
    process.stdout.write(failureText(test.fullName,
      test.result().errors));
  }
  // a hook that fails is the suite's error, never a test's
  onTestSuiteResult(suite: TestSuite) {
    process.stdout.write(failureText(suite.fullName, suite.errors()));
  }
  onTestModuleEnd(module: TestModule) {
    process.stdout.write(failureText(module.moduleId, module.errors()));
  }
}
