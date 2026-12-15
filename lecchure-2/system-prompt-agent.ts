
import "dotenv/config";
import { createAgent } from "langchain";

async function main() {
    console.log("Create the first LangChain agent!");
    const agent = createAgent({
        model: "google-genai:gemini-flash-lite-latest",
        systemPrompt:"you are a helpfull AI assistant specialization in automation testing and software development.Be clear,concise,and always think step by step"
    });

    const result = await agent.invoke(
        {
            messages : [{role : "user",content: "Who are you?"}]
        }
    )
    console.log("Agent Response: ");
    console.log(result.messages.at(-1)?.content)
}

main().catch(console.error);
