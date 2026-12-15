import "dotenv/config";
import { createAgent, tool } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";
import z from "zod";

const tokensApiKey = env.ANTHROPIC_API_KEY;

if (!tokensApiKey) {
    throw new Error("Set TOKENS_API_KEY or ANTHROPIC_API_KEY in .env to your Tokens.bd API key.");
}


const calculatorTool = tool(
    ({ expression }) => {
        try {
            return String(eval(expression))
        }
        catch(e) {
            return "Error: Invalid mathmatical expression";
        }
    },
    {
        name: "calculator",
        description: "Useful for performing mathematical calculations.Input should be a valid math expression like '25 * 4' or '100/2'",
        schema: z.object({
            expression: z.string().describe("The mathematical expression to evaluate")
        })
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

     const agent = createAgent
    (
        {
             
        model,
        systemPrompt:'You are helpfull automation testing assitant. Use the calculator tool whenever is required. Allways be helpfull and accurate',
     
        }
    )  
    
const queries = [
    // Arithmetic
    "What is 15 multiplied by 24?",
    "Calculate 100 divided by 4",
    "What is 125 + 375?",
    "Calculate 950 - 475",
    "What is 18 multiplied by 35?",
    "Calculate 144 divided by 12",

    // Percentage
    "What is 25% of 800?",
    "Calculate a 15% discount on 1200",
    "What percentage is 45 out of 180?",
    "Increase 500 by 20%",

    // Algebra
    "Solve for x: 2x + 5 = 15",
    "Solve for x: 3x - 7 = 20",
    "What is the value of x if 5x = 45?",
    "Solve the equation: x² - 5x + 6 = 0",
    "Simplify: 3x + 5x - 2x",

    // Geometry
    "Calculate the area of a rectangle with length 12 and width 8",
    "What is the area of a circle with radius 7?",
    "Calculate the perimeter of a square with side 9",
    "Find the volume of a cube with side length 5",

    // Fractions and decimals
    "Calculate 3/4 + 2/5",
    "What is 7/8 multiplied by 4/9?",
    "Convert 0.75 into a percentage",
    "Calculate 2.5 + 3.75",

    // Advanced Mathematics
    "Calculate the square root of 625",
    "What is 12 factorial?",
    "Calculate the logarithm of 1000 with base 10",
    "Find the derivative of x² + 3x + 5",
    "Calculate the integral of 2x",
    "Solve: 2x + 3y = 12 and x - y = 1",

    // General Knowledge
    "What is the capital of Bangladesh"
];

for (const q of queries)
{
    console.log(`\nQuestion: ${q}`);
    const resulut = await agent.invoke(
        {
            messages : 
            [
                {
                    role : "user" , content:q
                }
            ]
        }
    );

    console.log("Agent:",resulut.messages.at(-1)?.content)
}
    
}

main().catch(console.error)

