import assert from "node:assert/strict";
import test from "node:test";
import browserAutomation from "../extensions/index.js";
import type { ToolTextResult } from "../extensions/browser/types.js";

interface ExecutableTool {
  name: string;
  execute(id: string, params: Record<string, unknown>, signal?: AbortSignal): Promise<ToolTextResult>;
}

test("registers the browser automation toolset", () => {
  const tools: Array<{ name: string; executionMode?: string }> = [];
  const events: string[] = [];
  browserAutomation({
    registerTool: (tool: { name: string; executionMode?: string }) => { tools.push(tool); },
    on: (event: string) => { events.push(event); },
  } as never);

  assert.deepEqual(tools.map((tool) => tool.name), [
    "browser_open",
    "browser_navigate",
    "browser_observe",
    "browser_act",
    "browser_run",
    "browser_events",
    "browser_tabs",
    "browser_select",
    "browser_close",
  ]);
  assert.ok(tools.every((tool) => tool.executionMode === "sequential"));
  assert.deepEqual(events, ["session_shutdown"]);
});

test("browser_run invokes function expressions and always returns text", async () => {
  const tools: ExecutableTool[] = [];
  browserAutomation({
    registerTool: (tool: ExecutableTool) => { tools.push(tool); },
    on: () => undefined,
  } as never);

  const open = tools.find((tool) => tool.name === "browser_open");
  const run = tools.find((tool) => tool.name === "browser_run");
  const close = tools.find((tool) => tool.name === "browser_close");
  assert.ok(open && run && close);

  await open.execute("open", { name: "function-result-test", headless: true });
  try {
    const result = await run.execute("run", {
      name: "function-result-test",
      code: "() => ({ answer: 42 })",
    });

    assert.deepEqual(result.content, [{ type: "text", text: '{\n  "answer": 42\n}' }]);

    const undefinedResult = await run.execute("run-undefined", {
      name: "function-result-test",
      code: "() => undefined",
    });
    assert.deepEqual(undefinedResult.content, [{ type: "text", text: "undefined" }]);
  } finally {
    await close.execute("close", { name: "function-result-test" });
  }
});
