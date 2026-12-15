import "dotenv/config";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";

const tokensApiKey = env.ANTHROPIC_API_KEY;

if (!tokensApiKey) {
    throw new Error("Set TOKENS_API_KEY or ANTHROPIC_API_KEY in .env to your Tokens.bd API key.");
}

async function main() {
    console.log("Create LangChain Agnet...\n")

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
                systemPrompt:"You are Testing instrutor , Explain each concept in exactly tow sentence simple language"
            }
        );

        const question = 
        [
            {
                id:1,topic:"Smoke Testing",prompt : "What is a smoke testing"
            },
             {
                id:1,topic:"Sanity Testing",prompt : "What is a Sanity testing"
            }
            ,
             {
                id:1,topic:"Ad-hoc Testing",prompt : "What is a Ad-hoc testing"
            }

        ];


        const result = await Promise.all(
            question.map((q)=>
            
                agent.invoke({messages : [{role : "user",content : q.prompt}]})
            
            )
        );

        result.forEach((result,index)=>
        {
            const q = question[index];
            console.log(`${q.id}, ${q.topic}`);
            console.log(result.messages.at(-1)?.content);
            console.log("----".repeat(70));
        });
    
}

main().catch(console.error)

