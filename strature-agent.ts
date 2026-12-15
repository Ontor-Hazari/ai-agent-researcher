import "dotenv/config";
import { createAgent, tool } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";
import z from "zod";

const tokensApiKey = env.ANTHROPIC_API_KEY;

if (!tokensApiKey) {
    throw new Error("Set TOKENS_API_KEY or ANTHROPIC_API_KEY in .env to your Tokens.bd API key.");
}

const TestCaseSchema = z.object(
    {
        testCases: z.array(
            z.object(
                {
                    title: z.string(),
                    description:z.string(),
                    steps: z.array(z.string()),
                    priority: z.enum(["High","Medium","Low"]),
                    tags:z.array(z.string())

                }
            )
        )
    }
);

async function main() {

     console.log("Create The System Agent")
        
              const model = new ChatOpenAI({
                    model: "anthropic/claude-sonnet-5.5",
                    apiKey: tokensApiKey,
                    configuration: {
                        baseURL: "https://tokens.bd/v1",
                    },
                });

    const agent = createAgent(
        {
            model,
            systemPrompt: "You are a senior automaiton testing engineer. Always statured"
            +"JSON format requested. Be detailed and professional",
            responseFormat : TestCaseSchema
        }
    )

    const userStory = 'As a logged in user i want to add iteam to my shopping cart so'
    +'that i can purchase them later';


    const result = await agent.invoke({
        messages : [
            {
                role : "user",
                content : `Generate 3 detailed test cases for this user story : ${userStory}`
            }
        ]
    })

    console.log("=== Structured output ===");
    console.dir(result.structuredResponse.testCases)
    console.log(`\n Successfully generated ${result.structuredResponse.testCases.length}`)
    
}

main().catch(console.error)

