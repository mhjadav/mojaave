---
title: "Building an Advanced AI Chatbot Using OpenAI Functions and Vercel AI Library"
description: "A step by step guide to a chatbot that calls real functions, using OpenAI function calling and the Vercel AI library."
author: "Mahipat Jadav"
date: 2024-12-10
---

Building an AI chatbot is much easier today. OpenAI's function calling and Vercel's AI library do a lot of the heavy work for you. With these two tools, you can build a chatbot that is rich in features, scales well and reacts to what the user asks. In this guide I walk through the full build, with code and notes, so you can create your own bot and shape it to your needs.

## Why OpenAI and Vercel?

OpenAI's models, GPT-4 in particular, are very good with natural language. They also support structured function calls. This lets the model work with outside systems, fetch data and do complex tasks.

Vercel adds strong deployment tools and the `ai` library. The `ai` library makes it simple to connect an AI backend to a fast, responsive frontend.

## Step 1: Set up OpenAI functions

With function calling, you define tasks that the model can choose to run. This is very useful for chatbots that need to talk to APIs or work with structured data.

### Install the dependencies

Start by adding the `openai` library:

```bash
npm install openai
```

### Define the OpenAI logic

In your project, create a file called `lib/openai.js`. It will handle all calls to OpenAI. Here is an example with one function that fetches weather information:

```js
const { Configuration, OpenAIApi } = require("openai");

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY, // Your API key from OpenAI
});

const openai = new OpenAIApi(configuration);

async function getFunctionResponse(input) {
  const response = await openai.createChatCompletion({
    model: "gpt-4",
    messages: [{ role: "user", content: input }],
    functions: [
      {
        name: "fetch_weather",
        description: "Get current weather information",
        parameters: {
          type: "object",
          properties: {
            location: { type: "string", description: "City or location" },
          },
          required: ["location"],
        },
      },
    ],
    function_call: "auto",
  });

  return response.data.choices[0].message;
}

module.exports = { getFunctionResponse };
```

With this setup, the chatbot reads the user's input and decides by itself when to call `fetch_weather`. You can add more functions in the same way. For example: scheduling, fetching user data, or even controlling IoT devices.

## Step 2: Use Vercel's AI library

The Vercel AI library makes real-time chat between the UI and the backend simple. It is a great fit for a chatbot that should feel smooth and natural.

### Install the Vercel AI library

Add the `ai` library to your project:

```bash
npm install ai
```

### Build the frontend

The library gives you a `useChat` hook. It manages the user input, the list of messages and live updates for you. Here is a simple chatbot screen:

```jsx
import { useChat } from "ai/react";

export default function ChatBot() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: "/api/chat",
  });

  return (
    <div>
      <h1>AI Chatbot</h1>
      <div
        style={{
          border: "1px solid #ccc",
          padding: "1rem",
          maxHeight: "300px",
          overflowY: "scroll",
        }}
      >
        {messages.map((msg, index) => (
          <p key={index}>
            <strong>{msg.role}:</strong> {msg.content}
          </p>
        ))}
      </div>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          placeholder="Type your message"
          style={{ width: "80%" }}
        />
        <button type="submit" style={{ marginLeft: "1rem" }}>
          Send
        </button>
      </form>
    </div>
  );
}
```

This component gives you a simple and clean chat UI. The `messages` array holds the chat history. It shows messages from both the user and the bot as they come in.

## Step 3: Build the chat API

The `/api/chat` endpoint connects the frontend to OpenAI. It takes the user's message, calls an OpenAI function when needed, and sends back a reply.

### Create the endpoint

Add this code in `pages/api/chat.js`:

```js
import { getFunctionResponse } from "../../lib/openai";

export default async function handler(req, res) {
  const { message } = req.body;

  const result = await getFunctionResponse(message);

  if (result.function_call) {
    // Handle function calls
    const { name, arguments: args } = result.function_call;

    if (name === "fetch_weather") {
      const location = JSON.parse(args).location;
      // Mocked response; replace with a real weather API call
      return res
        .status(200)
        .json({ reply: `The weather in ${location} is Sunny, 25°C.` });
    }
  }

  res.status(200).json({ reply: result.content });
}
```

This endpoint handles OpenAI function calls like `fetch_weather`. To add a new feature, you add a new function and one more branch here.

## Step 4: Test the chatbot

Once everything is in place, run your Next.js app locally:

```bash
npm run dev
```

Open `http://localhost:3000` and talk to your chatbot. Ask something like "What's the weather in New York?" and watch function calling in action.

## Customize the chatbot

You can make your chatbot better in a few ways:

- **Add more functions.** Extend the `functions` array in `getFunctionResponse`. It can handle tasks like booking appointments, giving recommendations or fetching user data.
- **Connect outside APIs.** For weather, use a service like OpenWeatherMap to get live data. You can do the same with APIs for news, flight status or stock prices.
- **Personalize replies.** Change the prompts and the chat flow so they match your brand's tone and style.
- **Stream responses.** The Vercel AI library supports real-time streaming. This makes the chat feel more alive.

## Conclusion

OpenAI's function calling and the Vercel AI library work well together. You can build a strong, scalable chatbot that fits your exact needs. This setup makes it easy to handle structured data and dynamic tasks. It works for many apps, from customer support to virtual assistants.

The setup is also modular. You can start small and add new functions and features step by step. Whether it is a personal project or a big company product, this guide gives you a good start.

Happy coding!

*This post was first published on [Medium](https://blog.stackademic.com/building-an-advanced-ai-chatbot-using-openai-functions-and-vercel-ai-library-13479d0c5f73).*
