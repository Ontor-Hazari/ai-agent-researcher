/**
 * One-page LangChain + LangGraph learning project.
 * Covers: TypeScript/Node setup, environment variables, model configuration,
 * agents, prompts, tools, tool calling, Zod, structured output, test-case
 * generation, memory, SQLite persistence, HITL, parallelism, streaming,
 * and an AI software-testing assistant.
 *
 * Run: npx tsx full-testing-assistant.ts
 */
import "dotenv/config";
import { createAgent, tool } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";
import { env } from "node:process";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { z } from "zod";

// 1. Environment variables: put ANTHROPIC_API_KEY in .env.
const apiKey = env.ANTHROPIC_API_KEY ?? env.TOKENS_API_KEY;
if (!apiKey) {
  throw new Error("Set ANTHROPIC_API_KEY or TOKENS_API_KEY in .env");
}

// 2. LangChain model configuration.
const model = new ChatOpenAI({
  model: env.LLM_MODEL ?? "anthropic/claude-sonnet-5.5",
  apiKey,
  temperature: 0.2,
  configuration: { baseURL: env.LLM_BASE_URL ?? "https://tokens.bd/v1" },
});

// 3. Tool creation + Zod validation. Do not use eval for user input.
const calculator = tool(
  ({ operation, left, right }) => {
    if (operation === "add") return String(left + right);
    if (operation === "subtract") return String(left - right);
    if (operation === "multiply") return String(left * right);
    if (operation === "divide") return right === 0 ? "Error: division by zero" : String(left / right);
    return "Error: unsupported operation";
  },
  {
    name: "calculator",
    description: "Perform basic arithmetic for test-data calculations.",
    schema: z.object({
      operation: z.enum(["add", "subtract", "multiply", "divide"]),
      left: z.number(),
      right: z.number(),
    }),
  },
);

// 4. Structured output schema for AI-generated test cases.
const TestCaseSchema = z.object({
  testCases: z.array(z.object({
    title: z.string(),
    description: z.string(),
    steps: z.array(z.string()).min(1),
    expectedResult: z.string(),
    priority: z.enum(["High", "Medium", "Low"]),
    tags: z.array(z.string()),
  })).min(1),
});

type TestCaseResult = z.infer<typeof TestCaseSchema>;

const systemPrompt = `You are a senior QA automation engineer.
Give practical, precise answers. Prefer security, negative, boundary, usability,
and accessibility coverage. When asked for test cases, include all requested fields.`;

// 5. Basic agent creation, system prompt, tool calling, and SQLite persistence.
const checkpointer = SqliteSaver.fromConnString("./full-assistant-memory.db");
const agent = createAgent({
  model,
  tools: [calculator],
  systemPrompt,
  checkpointer,
});

const config = { configurable: { thread_id: "full-testing-assistant-demo" } };

async function askHuman(question: string): Promise<string> {
  const rl = readline.createInterface({ input, output });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim().toLowerCase();
}

async function generateTestCases(userStory: string): Promise<TestCaseResult> {
  const structuredAgent = createAgent({
    model,
    systemPrompt,
    responseFormat: TestCaseSchema,
  });
  const result = await structuredAgent.invoke({
    messages: [{
      role: "user",
      content: `Generate 3 detailed test cases for this user story:\n${userStory}`,
    }],
  });
  return TestCaseSchema.parse(result.structuredResponse);
}

async function demonstrateMemory(): Promise<void> {
  console.log("\n=== Conversation memory + SQLite persistence ===");
  const first = await agent.invoke({
    messages: [{ role: "user", content: "I am testing checkout for an e-commerce website." }],
  }, config);
  console.log("Agent:", first.messages.at(-1)?.content);
  const second = await agent.invoke({
    messages: [{ role: "user", content: "Suggest three high-priority negative tests for it." }],
  }, config);
  console.log("Agent remembers context:", second.messages.at(-1)?.content);
}

async function demonstrateParallel(): Promise<void> {
  console.log("\n=== Parallel execution ===");
  const topics = ["Smoke testing", "Sanity testing", "Regression testing"];
  const results = await Promise.all(topics.map((topic) => agent.invoke({
    messages: [{ role: "user", content: `Explain ${topic} in exactly two sentences.` }],
  })));
  results.forEach((result, index) => console.log(`\n${topics[index]}:\n${result.messages.at(-1)?.content}`));
}

async function demonstrateStreaming(): Promise<void> {
  console.log("\n=== Streaming response ===");
  const stream = await agent.stream({
    messages: [{ role: "user", content: "Explain functional and non-functional testing briefly." }],
  });
  for await (const chunk of stream) {
    const messages = (chunk.messages as unknown as { messages?: Array<{ content?: unknown }> }).messages;
    const message = messages?.at(-1);
    if (message && typeof message.content === "string") process.stdout.write(message.content);
  }
  console.log();
}

async function main(): Promise<void> {
  console.log("=== AI Software Testing Assistant ===");

  // Basic agent + tool calling.
  const toolResult = await agent.invoke({
    messages: [{ role: "user", content: "Use the calculator to multiply 15 by 24." }],
  }, config);
  console.log("\nTool-calling result:", toolResult.messages.at(-1)?.content);

  // Structured output + AI test-case generation.
  const testCases = await generateTestCases(
    "As a logged-in user, I want to add products to my shopping cart so I can buy them later.",
  );
  console.log("\n=== Generated structured test cases ===");
  console.dir(testCases, { depth: null });

  // Human-in-the-loop approval workflow.
  const decision = await askHuman("\nApprove these test cases? (yes/no/improve): ");
  if (decision === "improve") {
    const feedback = await askHuman("Feedback: ");
    const improved = await agent.invoke({
      messages: [{ role: "user", content: `Improve the generated test cases using this feedback: ${feedback}` }],
    }, config);
    console.log("Improved output:\n", improved.messages.at(-1)?.content);
  } else {
    console.log(decision === "yes" ? "Test cases approved." : "Test cases rejected.");
  }

  await demonstrateMemory();
  await demonstrateParallel();
  await demonstrateStreaming();
  console.log("\nSQLite conversation saved to ./full-assistant-memory.db");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
