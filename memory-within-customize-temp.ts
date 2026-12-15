import "dotenv/config";
import { createAgent, tool } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";
import z from "zod";
import {MemorySaver} from "@langchain/langgraph"

const tokensApiKey = env.ANTHROPIC_API_KEY;

if (!tokensApiKey) {
    throw new Error("Set TOKENS_API_KEY or ANTHROPIC_API_KEY in .env to your Tokens.bd API key.");
}


async function main() {

      console.log("Create The System Agent")
        
              const model = new ChatOpenAI({
                    model: "anthropic/claude-sonnet-5.5",
                    apiKey: tokensApiKey,
                    configuration: {
                        baseURL: "https://tokens.bd/v1",
                    },
                    temperature : 0.1,
                    maxTokens: 500
                });
    
const checkpointer = new MemorySaver();
    const agent = createAgent(
        {
            model,
            systemPrompt: "You are a helpful automation testing assistant",
            checkpointer


        }
    );

    const threadId = "test-session-1"

    console.log("=== Turn 1 ===");
    let result = await agent.invoke({
        messages : 
        [
            {
                role : "user",
                content : "I need to test the login functionality using playwright typscript"
            }
        ]
    }, {
        configurable: { thread_id: threadId }
    });

    console.log("Agent",result.messages.at(-1)?.content);

    console.log("\n === Turn 2 (No Memory ====");

    result = await agent.invoke
    (
        {
            messages : [
                {
                   role : "user",
                   content : "What test cases should i wirte?"
                }
            ]
        } , 
        {
            configurable : {thread_id : threadId}
        }
    )
    console.log("Agent:",result.messages.at(-1)?.content);
}

main().catch(console.error)