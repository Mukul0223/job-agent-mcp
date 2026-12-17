import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const MODEL = "claude-sonnet-5-5";
const MAX_STEPS = 6;

const anthropic = new Anthropic(); // reads ANTHROPIC_API_KEY

const mcp = new Client({ name: "job-agent", version: "0.1.0" });
await mcp.connect(
  new StdioClientTransport({ command: "npx", args: ["tsx", "src/server.ts"] })
);

// Convert MCP tool definitions into Claude tool definitions.
const { tools } = await mcp.listTools();
const claudeTools: Anthropic.Tool[] = tools.map((t) => ({
  name: t.name,
  description: t.description ?? "",
  input_schema: t.inputSchema as Anthropic.Tool.InputSchema,
}));

export async function ask(question: string): Promise<string> {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: question }];

  for (let step = 0; step < MAX_STEPS; step++) {
    const res = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system:
        "You help a job seeker understand their application pipeline. " +
        "Use the tools to get real data. Never invent applications.",
      tools: claudeTools,
      messages,
    });

    messages.push({ role: "assistant", content: res.content });

    if (res.stop_reason !== "tool_use") {
      return res.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n");
    }

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of res.content) {
      if (block.type !== "tool_use") continue;
      const out = await mcp.callTool({
        name: block.name,
        arguments: block.input as Record<string, unknown>,
      });
      results.push({
        type: "tool_result",
        tool_use_id: block.id,
        content: JSON.stringify(out.content),
      });
    }
    messages.push({ role: "user", content: results });
  }
  return "Stopped: too many tool steps.";
}

const question =
  process.argv.slice(2).join(" ") ||
  "Which applications should I follow up on this week?";
console.log(await ask(question));
await mcp.close();
process.exit(0);
