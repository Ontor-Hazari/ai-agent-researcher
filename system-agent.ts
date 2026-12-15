
import "dotenv/config";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";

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
        });
    

    const agent = createAgent( 
        {
            model ,
          systemPrompt: "You are a SQA Engineer working to testing any applicaiton"
        }

    )

    const result = await agent.invoke({
       messages : [
        {
        role :"user",
        content : "How to ensure software quality ?"
        }
       ]
    })
    
console.log("Agent Response");
console.log(result.messages.at(-1)?.content)

}

main().catch(console.error)
