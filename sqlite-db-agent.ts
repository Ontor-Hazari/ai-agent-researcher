
import "dotenv/config";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";
import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";

const tokensApiKey = env.ANTHROPIC_API_KEY;

if (!tokensApiKey) {
    throw new Error(
        "Set ANTHROPIC_API_KEY in .env to your Tokens.bd API key."
    );
}

async function main() {

    console.log("Step 1: Creating Conversation Memory...\n");

    const checkpointer = SqliteSaver.fromConnString("./memory.db");

    const model = new ChatOpenAI({
        model: "anthropic/claude-sonnet-5.5",
        apiKey: tokensApiKey,
        configuration: {
            baseURL: "https://tokens.bd/v1",
        },
    });

    const agent = createAgent({
        model,
        systemPrompt:
            "You are a helpful senior automation testing assistant. Always remember previous context and be practical.",
        checkpointer,
    });

    const threadId = "demo-persistent-memory";

    const conversation = [
        "I am currently testing the login functionality of an e-commerce website",
        "Please suggest important negative test cases for login",
        "Also add some boundary value analysis test cases",
    ];

    for (const [index, message] of conversation.entries()) {

        console.log(`\n...Turn ${index + 1}...`);
        console.log("You:", message);

        const result = await agent.invoke(
            {
                messages: [
                    {
                        role: "user",
                        content: message,
                    },
                ],
            },
            {
                configurable: {
                    thread_id: threadId,
                },
            }
        );

        console.log("Agent:", result.messages.at(-1)?.content);
    }

    console.log("\n=================");
    console.log("Conversation saved successfully!");
    console.log("Now stop this process (Ctrl + C).");
    console.log("Then run -> 2-continue-memory.ts");
    console.log("=================");
}

main().catch(console.error);
