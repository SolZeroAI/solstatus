import { defineConfig } from "oxlint"
import { agentToolIgnorePatterns, recommended } from "oxlint-plugin-solzero/config"

export default defineConfig({
  extends: [recommended],
  // A disable comment that suppresses nothing fails lint, so stale suppressions cannot pile up.
  options: { reportUnusedDisableDirectives: "error" },
  plugins: ["unicorn", "typescript", "oxc", "react"],
  jsPlugins: [{ name: "effect", specifier: "@mpsuesser/oxlint-plugin-effect" }],
  ignorePatterns: [
    ...agentToolIgnorePatterns,
    "**/dist/**",
    "**/node_modules/**",
    "**/.wrangler/**",
    "**/.alchemy/**",
    "**/.output/**",
    "**/*.gen.ts",
    "**/tsconfig.json",
    "nub.lock",
    "packages/app/src/registry/**",
    "packages/common/src/db/migrations/**",
    "packages/app/cloudflare-env.d.ts",
  ],
  rules: {
    // tester-army/e2e is the only runner. Reject *.test.* and *.spec.* outside a test directory.
    "solzero/no-colocated-tests": "error",
    // Application code reads config from the worker env or an Effect service.
    // Stack, script, and test files are exempt below.
    "effect/avoid-process-env": "error",
    "effect/avoid-node-imports": "error",
    // Schedule and Effect timing already use duration strings. Keep that shape.
    "effect/prefer-duration-constructors": "error",
    // These already hold. Turn them on so new code cannot drift.
    // Left off, because they do not fit this tree:
    // solzero/no-if-statement and solzero/no-ternary rewrite handlers and charts.
    // solzero/no-return-in-arrow rejects the Drizzle and React callbacks.
    // solzero/prevent-dynamic-imports rejects the Vite plugin imports.
    // solzero/no-manual-effect-channels rejects the runApi callback contract.
    // effect/effect-run-in-body rejects Effect.runPromise in runApi, which is the client boundary.
    // effect/prefer-effect-is rejects `typeof window === "undefined"`, the SSR guard in active-theme.
    // effect/prefer-effect-fn rejects SolStatusProgram, which is the Alchemy stack body.
    // effect/prefer-arr-match, effect/no-length-comparison, effect/avoid-native-object-helpers,
    // effect/avoid-direct-json, and effect/prefer-arr-sort rewrite charts, handlers, and the
    // shared e2e files. scripts/e2e/models.ts and scripts/e2e/filters.ts stay identical across repos.
    // effect/use-clock-service rejects Date in the charts and the monitor workers.
    // effect/avoid-native-fetch rejects fetch in those workers and in the e2e helpers.
    // effect/avoid-sync-fs rejects the e2e config and session helper, which run before an Effect runtime.
    // effect/casting-awareness rejects the SAFETY casts in scripts/e2e/models.ts and stack-options.
    // effect/require-schema-type-alias wants unread aliases for the request schemas.
    // effect/no-service-constructor-imports treats every local make* import as an Effect service.
    // effect/avoid-react-hooks rejects React state in the dashboard.
    // effect/prefer-match-over-switch rewrites the chart and time-range switches.
    // effect/prefer-option-over-null, effect/avoid-try-catch, effect/avoid-untagged-errors,
    // effect/imperative-loops, effect/use-console-service, effect/use-filesystem-service,
    // effect/use-path-service, and effect/use-command-executor-service rewrite the monitor
    // workers, e2e helpers, and React components, which are not Effect programs.
    // effect/require-filter-metadata wants metadata on Array.filter in those same files.
    // effect/no-shape-in-symbol-names rejects Recharts `shape` in the uptime chart.
    "effect/throw-in-effect-gen": "error",
    "effect/avoid-any": "error",
    "effect/avoid-ts-ignore": "error",
    "effect/avoid-non-null-assertion": "error",
    "effect/prefer-redacted-config": "error",
    "effect/avoid-direct-tag-checks": "error",
    "solzero/no-pipe-ladder": "error",
    "solzero/no-flatmap-ladder": "error",
    "solzero/no-effect-call-in-effect-arg": "error",
    "solzero/no-nested-effect-call": "error",
    "solzero/no-effect-as": "error",
    "solzero/no-option-as": "error",
    "solzero/no-arrow-ladder": "error",
    "solzero/no-branch-in-object": "error",
    "solzero/no-iife-wrapper": "error",
    "solzero/no-effect-never": "error",
    "solzero/no-effect-async": "error",
    "solzero/no-effect-do": "error",
    "solzero/no-effect-bind": "error",
    "solzero/no-nested-effect-gen": "error",
    "solzero/no-match-void-branch": "error",
    "solzero/no-match-effect-branch": "error",
    "solzero/warn-effect-sync-wrapper": "error",
    "solzero/no-effect-side-effect-wrapper": "error",
    "solzero/no-effect-orElse-ladder": "error",
    "solzero/prefer-option-over-null": "error",
    "solzero/avoid-untagged-errors": "error",
    // The tree already imports Effect from its submodules. Keep the package barrel out.
    "effect/no-barrel-imports": "error",
    "effect/avoid-data-tagged-error": "error",
    "effect/avoid-option-getorthrow": "error",
    "effect/avoid-yield-ref": "error",
    "effect/no-effect-ignore-then-as": "error",
    "effect/avoid-platform-coupling": "error",
    "effect/context-tag-extends": "error",
    "effect/avoid-schema-suffix": "error",
    "effect/no-opaque-instance-fields": "error",
    "effect/prefer-array-fromoption-over-option-match-empty": "error",
    "effect/effect-promise-vs-trypromise": "error",
    "effect/effect-catchall-default": "error",
    "effect/avoid-expect-in-if": "error",
    // Schema, Option, and Predicate already use namespace imports.
    "effect/prefer-namespace-imports": "error",
    // Effect.gen does not yield inside a for loop.
    "effect/yield-in-for-loop": "error",
    // Boolean schema fields already use an is/has/can prefix, and maybe* is unused.
    "effect/require-is-prefix-for-boolean-schema-field": "error",
    "effect/maybe-prefix-requires-option": "error",
    // No Effect.forEach, Effect.all, or Effect.validate hides its concurrency.
    "effect/require-effect-concurrency": "error",
    // These already hold. Object and {}, chained assertions, Reflect, module mocks,
    // and runtime typeof (other than an undefined existence probe) stay out.
    "effect/avoid-object-type": "error",
    "effect/no-chained-type-assertions": "error",
    "effect/no-conditional-empty-object-spread": "error",
    "effect/no-module-mocking": "error",
    "effect/no-reflect-apply": "error",
    "effect/no-reflect-get": "error",
    "effect/no-widen-then-assert": "error",
    "effect/no-known-value-widening": "error",
    "effect/no-runtime-typeof": "error",
    // These already hold. Turn them on so new code cannot drift.
    // Mutable module state, Object/unknown holes, missing SAFETY comments,
    // native HTTP/random/temp-file/vm stay out.
    "effect/avoid-mutable-state": "error",
    "effect/no-object-parameters": "error",
    "effect/no-unknown-parameters": "error",
    "effect/no-unknown-returns": "error",
    "effect/no-unknown-type-aliases": "error",
    "effect/no-unsafe-dictionary-type": "error",
    "effect/require-safety-comment-for-type-assertion": "error",
    "effect/use-http-client-service": "error",
    "effect/use-random-service": "error",
    "effect/use-temp-file-scoped": "error",
    "effect/vm-in-wrong-file": "error",
  },
  overrides: [
    {
      // TanStack Table v8 returns a new table object from useReactTable on each render, so the
      // React Compiler skips this component. The rule reports that skip, not a defect here.
      files: ["packages/app/src/components/data-table/data-table.tsx"],
      rules: { "react/incompatible-library": "off" },
    },
    {
      // The dashboard API already logs with Effect.log* and Effect.withSpan.
      // Monitor workers and the OTP log stay on console: the worker log is the local
      // delivery path, and those files are not Effect programs.
      files: ["packages/app/src/server/**"],
      rules: { "solzero/use-effect-otel": "error" },
    },
    {
      // Config files, scripts, the CLI entry, tests, and the Alchemy stack run in Node before an
      // Effect runtime exists. They read process.env and Node modules directly.
      files: [
        "**/*.config.ts",
        "**/scripts/**",
        "src/index.ts",
        "tests/**",
        "packages/infra/src/alchemy.run.ts",
        "packages/infra/src/stack-options.ts",
        "packages/api/infra/index.ts",
        "packages/app/infra/index.ts",
        "packages/common/infra/index.ts",
      ],
      rules: {
        "effect/avoid-process-env": "off",
        "effect/avoid-node-imports": "off",
      },
    },
  ],
})
