
import "dotenv/config";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";

const tokensApiKey = env.ANTHROPIC_API_KEY;

if (!tokensApiKey) {
    throw new Error("Set TOKENS_API_KEY or ANTHROPIC_API_KEY in .env to your Tokens.bd API key.");
}

async function main() {
    console.log("Create the first LangChain agent!");

  const model = new ChatOpenAI({
        model: "anthropic/claude-sonnet-5.5",
        apiKey: tokensApiKey,
        configuration: {
            baseURL: "https://tokens.bd/v1",
        },
    });

    const agent = createAgent({
        model,
        tools: [],
    });

    const input = {
        messages: [

            
                 {
                role: "system",
                content: "You are a software testing instuctor"
            }
            
,
            {
                role: "user",
                content: "Explain functional testing and non functional testing with examples"
            }
        ]
    }

    console.log("Agent Response : \n");
    const stream = await agent.streamEvents(input,{
        version : "v3"
    })

for await (const message of stream.messages)
{
    for await(const token of message.text)
    {
        console.log(token)
    }
}

const finalResult = await stream.output;
console.log("\Streaming complete");
const finalMessage = finalResult.messages.at(-1)
console.log("\nComplete Final Response");
console.log(finalMessage?.content)



}

main().catch(console.error);
