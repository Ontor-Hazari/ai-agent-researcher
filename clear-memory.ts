import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";

async function clear() {

    const checkpointer =  SqliteSaver.fromConnString("./memory.db");

     await checkpointer.deleteThread("demo-persistent-memory")

     console.log("Memory Cleared for thread: demo-persistent-memory")

    
}

clear().catch(console.error)