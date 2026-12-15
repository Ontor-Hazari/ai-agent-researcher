
import "dotenv/config";
import { createAgent } from "langchain";

async function main() {
    console.log("Create the first LangChain agent!");
    const agent = createAgent({
        model: "google-genai:gemini-flash-lite-latest",
        systemPrompt:"you are an experince software instrutor"+
        "Explain each concept in exactly two sentence uisng simple language"
    });

    const question = [
        {
            id:1,topic: "Smoke Testing", prompt: "What is smoke testing?"
        },
        {
            id:2,topic: "Sanity Testing",prompt: "What is sanity testing"
        }
    ]

    const results = await Promise.all
    (
        question.map(
            (q)=> agent.invoke({messages:[{role:"user",content:q.prompt}]})
        )
    );

    results.forEach((result,index)=>
    {
        const q = question[index];
         console.log(`${q.id}. ${q.topic}`);
         console.log(result.messages.at(-1)?.content);
         console.log("----".repeat(70));
    })

    
} 


main().catch(console.error);
