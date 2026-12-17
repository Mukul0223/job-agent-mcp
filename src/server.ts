import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { pool } from "./db.js";

const STATUSES = ["applied", "screening", "interview", "offer", "rejected"] as const;

const server = new McpServer({ name: "job-tracker", version: "0.1.0" });

const text = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
});

server.registerTool(
  "list_applications",
  {
    title: "List applications",
    description: "List job applications, optionally filtered by status.",
    inputSchema: { status: z.enum(STATUSES).optional() },
  },
  async ({ status }) => {
    const { rows } = status
      ? await pool.query(
          "SELECT * FROM applications WHERE status = $1 ORDER BY applied_on DESC",
          [status]
        )
      : await pool.query("SELECT * FROM applications ORDER BY applied_on DESC");
    return text(rows);
  }
);

server.registerTool(
  "stale_applications",
  {
    title: "Stale applications",
    description:
      "Applications with no final outcome that were submitted more than N days ago.",
    inputSchema: { days: z.number().int().min(1).max(365).default(10) },
  },
  async ({ days }) => {
    const { rows } = await pool.query(
      `SELECT * FROM applications
       WHERE status NOT IN ('offer','rejected')
         AND applied_on < CURRENT_DATE - $1::int
       ORDER BY applied_on`,
      [days]
    );
    return text(rows);
  }
);

server.registerTool(
  "pipeline_stats",
  {
    title: "Pipeline stats",
    description: "Count of applications per status.",
    inputSchema: {},
  },
  async () => {
    const { rows } = await pool.query(
      "SELECT status, COUNT(*)::int AS count FROM applications GROUP BY status"
    );
    return text(rows);
  }
);

await server.connect(new StdioServerTransport());
