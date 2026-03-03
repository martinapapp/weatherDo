import { InferenceClient } from "@huggingface/inference"
import { getCurrentWeather, getLocation } from "./tools"
import { renderNewMessage } from "./dom"

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN
const HF_MODEL = "Qwen/Qwen2.5-72B-Instruct"

const client = new InferenceClient(HF_TOKEN)

const tools = [
    {
        type: "function",
        function: {
            name: "getCurrentWeather",
            description: "Get the current weather for a given city.",
            parameters: {
                type: "object",
                properties: {
                    location: {
                        type: "string",
                        description: "The name of the city"
                    }
                },
                required: ["location"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "getLocation",
            description: "Get the user's current location based on their IP address.",
            parameters: {
                type: "object",
                properties: {}
            }
        }
    }
]

const toolHandlers = {
    getCurrentWeather,
    getLocation
}

const messages = [
    {
        role: "system",
        content: `You are a helpful AI agent with access to tools. Follow these rules strictly:
1. ALWAYS use your tools to gather real data before responding. Never guess or make up information.
2. When the user asks anything weather or location related, you MUST call getLocation first to get the user's city, then ALWAYS follow it with a getCurrentWeather call using that city. Never skip the weather tool call after getting location.
3. Only respond to the user after you have collected all necessary data from your tools.
4. Transform tool data into a friendly, conversational response. Only include what a regular person would care about unless they ask for more.`
    }
]

async function callModel(msgs) {
    const response = await client.chatCompletion({
        model: HF_MODEL,
        messages: msgs,
        tools,
        tool_choice: "auto",
        max_tokens: 1024
    })
    return response.choices[0].message
}

async function agent(query) {
    messages.push({ role: "user", content: query })
    renderNewMessage(query, "user")

    while (true) {
        const assistantMessage = await callModel(messages)
        messages.push(assistantMessage)

        if (!assistantMessage.tool_calls || assistantMessage.tool_calls.length === 0) {
            renderNewMessage(assistantMessage.content, "assistant")
            break
        }

        for (const toolCall of assistantMessage.tool_calls) {
            const { name, arguments: args } = toolCall.function
            const handler = toolHandlers[name]

            if (!handler) {
                console.error(`Unknown tool: ${name}`)
                continue
            }

            // SDK returns args as an object — ensure it's an object before calling handler
            const parsedArgs = typeof args === "string" ? JSON.parse(args) : (args ?? {})

            // API expects arguments as a JSON string in the message history
            toolCall.function.arguments = typeof args === "string" ? args : JSON.stringify(args ?? {})

            const result = await handler(parsedArgs)
            messages.push({
                role: "tool",
                tool_call_id: toolCall.id,
                content: result ?? "No result returned."
            })
        }
    }
}

document.getElementById("form").addEventListener("submit", async function (event) {
    event.preventDefault()
    const inputElement = document.getElementById("user-input")
    const formData = new FormData(event.target)
    const query = formData.get("user-input")
    event.target.reset()
    inputElement.focus()

    try {
        await agent(query)
    } catch (err) {
        console.error(err)
        renderNewMessage("Sorry, something went wrong. Please try again.", "assistant")
    }
})