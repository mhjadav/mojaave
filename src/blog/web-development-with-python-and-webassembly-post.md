---
title: "Web Development with Python and WebAssembly"
description: "Run real Python in the browser with Pyodide, then use it for a small sentiment analysis demo."
author: "Mahipat Jadav"
date: 2024-07-09
---

WebAssembly (Wasm) changed how we think about web development. It lets languages like C, C++ and Rust run in the browser. One of the most exciting projects here is Pyodide. It brings the full Python runtime to the web.

In this guide I show you how to set up Pyodide and run Python code in the browser. As an example, we will do sentiment analysis with the TextBlob library.

## What is Pyodide?

Pyodide is an open-source project. It gives you a Python interpreter compiled to WebAssembly. With it you can run Python code in the browser, with access to the standard library and other packages.

Pyodide is a great fit for interactive Python apps, data analysis and learning tools.

## Step 1: Create your HTML file

Start with a basic HTML file. It loads Pyodide and holds the UI for the sentiment analysis.

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sentiment Analysis with Pyodide and TextBlob</title>
    <!-- Include the Pyodide library -->
    <script src="https://cdn.jsdelivr.net/pyodide/v0.23.0/full/pyodide.js"></script>
    <!-- Include the micropip library for package management -->
    <script src="https://cdn.jsdelivr.net/npm/@pyodide/micropip@0.1.2/dist/micropip.min.js"></script>
    <style>
      body {
        font-family: Arial, sans-serif;
        margin: 20px;
      }
      textarea,
      input {
        display: block;
        margin: 10px 0;
      }
    </style>
  </head>
  <body>
    <textarea
      id="textinput"
      name="textinput"
      cols="80"
      rows="10"
      placeholder="Enter text for sentiment analysis"
    ></textarea>
    <input
      id="analyzeButton"
      type="button"
      value="Analyze Sentiment"
      onclick="analyzeSentiment()"
    />
    <textarea
      id="result"
      name="result"
      cols="80"
      rows="10"
      readonly
      placeholder="Sentiment Analysis Result"
    ></textarea>

    <script>
      // Function to analyze sentiment
      async function analyzeSentiment() {
        document.getElementById("result").value = "Analyzing.....Please wait.";
        document.getElementById("analyzeButton").disabled = true;

        // Load Pyodide
        const pyodide = await loadPyodide();
        await pyodide.loadPackage("micropip");

        // Install the TextBlob package
        await pyodide.runPythonAsync(`
import micropip
await micropip.install('textblob')
`);

        // Fetch the external Python code
        const response = await fetch("sentiment.py");
        const pythonCode = await response.text();

        // Define the Python code to run
        const textInput = document.getElementById("textinput").value;
        const analyzeCode = `
${pythonCode}
result = analyze_sentiment("${textInput}")
result
`;

        // Execute the Python code and get the result
        const result = await pyodide.runPythonAsync(analyzeCode);
        const sentimentResult = JSON.parse(result);

        // Update the result textarea
        document.getElementById("result").value =
          `Sentiment: ${sentimentResult.sentiment}\nScore: ${sentimentResult.score}`;
        document.getElementById("analyzeButton").disabled = false;
      }
    </script>
  </body>
</html>
```

## Step 2: Create your Python file

Next, create a `sentiment.py` file. It holds the Python code that does the sentiment analysis. Put it in the same folder as your HTML file.

```python
from textblob import TextBlob
import json


def analyze_sentiment(text):
    blob = TextBlob(text)
    sentiment = blob.sentiment.polarity
    if sentiment > 0:
        sentiment_label = "Positive"
    elif sentiment < 0:
        sentiment_label = "Negative"
    else:
        sentiment_label = "Neutral"
    return json.dumps({
        "sentiment": sentiment_label,
        "score": sentiment
    })
```

## Step 3: Serve your files

To open the HTML file and test it, you need to serve the files from a web server. A simple HTTP server is enough.

If you have Python installed, you can use its built-in HTTP server:

```bash
python -m http.server
```

This serves the files in the current folder at `http://localhost:8000/`. Open this URL in your browser to see the sentiment analysis tool at work.

## Going further

For more advanced use cases, you can look into:

- **Loading more Python packages:** Pyodide supports a wide range of packages. You can install them with `micropip` and manage your dependencies.
- **Passing data between JavaScript and Python:** Pyodide lets you send data both ways. You can use this to build bigger apps.
- **Speed:** Pyodide is powerful, but large Python scripts and heavy data work can slow things down. Try to make your code faster, or move heavy work to web workers.

## Wrapping up

Pyodide is a big step forward for Python in the browser. With this guide you can set up a basic Python app in the browser. From there you can explore interactive web development with Python. Pyodide is a strong and flexible choice for learning tools, data analysis or dynamic web apps.

Happy coding!

*This post was first published on [Medium](https://blog.stackademic.com/web-development-with-python-and-webassembly-0581965f7cba).*
