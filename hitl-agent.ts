import "dotenv/config";
import { createAgent, tool } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";
import z from "zod";
import {MemorySaver} from "@langchain/langgraph"
import * as readline from "readline"
import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";

const tokensApiKey = env.ANTHROPIC_API_KEY;

if (!tokensApiKey) {
    throw new Error("Set TOKENS_API_KEY or ANTHROPIC_API_KEY in .env to your Tokens.bd API key.");
}

//----Schema-----
const TestCaseSchema = z.array(
    z.object(
        {
            title : z.string(),
            steps: z.array(z.string()),
            expectedResult: z.string(),
            priority: z.enum(["High","Medium","Low"]),
        }
    ),
);

//-----ask human input -----

function askHuman(question : string):Promise<string>
{
    const rl = readline.createInterface({input:process.stdin,output:process.stdout});
    return new Promise((resolve)=>
    {
        rl.question(question,(answer)=>
        {
            rl.close();
            resolve(answer.trim().toLowerCase());
        })
    })
}

async function main() {
    console.log("Human-in-theLoop: Test case Approval Workflow \n");

     const model = new ChatOpenAI({
                        model: "anthropic/claude-sonnet-5.5",
                        apiKey: tokensApiKey,
                        configuration: {
                            baseURL: "https://tokens.bd/v1",
                        },
                        temperature : 0.1
                       
                    });

                    const checkpointer = SqliteSaver.fromConnString("./htl-memory.db");

const agent = createAgent(
    {
        model,
        checkpointer,
        systemPrompt: "you are a senior automation testing engineer . Generate clear, practical test cases. when the the human gives feedback the testcases accordingly"
    }
);

const threadId = "hitl-login-demo"

const userPrompt = 
"Create loign test cases for an e-commerce website. Include title,steps,expectedResult, and priority. Return the testcases in JSON format"
  
let result = await agent.invoke
(
    {
        messages : [
            {
                role : "user",
                content : userPrompt
            }
            
        ]
    },

    {
          configurable : {
         thread_id : threadId
                }
    }
);

console.log("\nAgent Generated Test Cases: ");
console.log(result.messages.at(-1)?.content);


// human Decission

const decision = await askHuman(
"\nDo you approve these test case? (yes/no/improve): "
);

//agent Improve

if(decision === "yes")
{
    console.log("\nTest cases approved! Final output Rady");
}
else if  (decision === "improve")
{
    const feedback = await askHuman("Enter Your feedback");

    result = await agent.invoke(
    {
        messages: [
            {
                role : "user",
                content : `Improve the previouse test cases based on this feedback : ${feedback}`
            }
        ]
    },
    {
        configurable : {thread_id:threadId}
    }
);

console.log("\nUpdated Test Cases: ");
console.log(result.messages.at(-1)?.content)
}
else if ( decision === "no")
{
    console.log("\nTest cases rejected");
}
else
{
    console.log("\nInvalid decision!");
}


}
main().catch(console.error)