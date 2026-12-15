import "dotenv/config";
import { createAgent, tool } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "node:process";
import z from "zod";
import {MemorySaver} from "@langchain/langgraph"
import * as readline from "readline"
import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";


import 
{
     launchBrowser,
     navigateToUrl,
     getPageContent,
     getText,
     clickElement,
     fillField,
     takeScreenshot,
     typeText,
     closeBrowser
} from "./playwright-tool.js"

const tokensApiKey = env.GPT_ASTRA;

if (!tokensApiKey) {
    throw new Error("Set GPT_ASTRA  Api key  in .env to your Tokens.bd API key.");
}
 async function  main() {

        const model = new ChatOpenAI({
                        model: "openai/gpt-6.3-astra",
                        apiKey: tokensApiKey,
                        configuration: {
                            baseURL: "https://tokens.bd/v1",
                        },
                        temperature : 0.1 ,
                        maxTokens : 1500
                       
                    });


     const agent = createAgent 
     (
        {
            model,
            tools : 
            [
                launchBrowser,
                navigateToUrl,
                fillField,
                clickElement,
                getText,
                takeScreenshot,
                closeBrowser,
        ]
            ,
          systemPrompt: `You are a professional Playwright browser automation assistant.

Rules:
1. Always call launchBrowser before any browser action.
2. Navigate only after the browser is successfully launched.
3. Follow the requested steps in exact order.
4. Do not repeat successful actions.
5. Verify the login result.
6. Take the screenshot before closing the browser.
7. Close the browser after completing all tasks.
8. Stop when the task is complete.
`    }
     );

const task = `Task Title: SauceDemo Login Automation

Website URL: https://www.saucedemo.com/

Steps:
1. Open the website.
2. Enter the User Name = "standard_user"
3. Enter the Password = "secret_sauce"
4. Click the Login button.
5. Verify that the inventory page is displayed.
6. Take a screenshot named "login-success.png".
7. Save the screenshot in the folder "screenshots".
8. Close the browser.
`;



    console.log("Starting browser automation...");
    const result = await agent.invoke({
        messages: [{ role: "user", content: task }],
        
           
        
    },
{
      recursionLimit: 50
});

    console.log("\n===== Final Result =====\n");
    console.log(result);
    console.log("\n=========================");
    console.log(result.messages.at(-1)?.content);
 }

 main().catch(console.error)



