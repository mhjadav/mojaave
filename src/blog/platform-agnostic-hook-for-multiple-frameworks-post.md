---
title: "How to Build a Platform-Agnostic Hook for Multiple Frameworks"
description: "Write your data-fetching logic once, keep it framework-free, and add a small adapter for React, Svelte and plain JavaScript."
author: "Mahipat Jadav"
date: 2025-01-21
---

When you build a reusable JavaScript library, one common challenge is making the code platform-agnostic. That means the same logic should work in React, Vue, Svelte, or even plain (vanilla) JavaScript.

In this post I show how to build a hook that works with any framework or library. The trick is in how you structure the code. You keep the core logic free of any framework. Then you add a small adapter for each framework.

## The goal

I want one utility that handles data fetching, posting and state. It should work with React, Svelte, Vue and vanilla JavaScript.

To do this, I put the core logic in a class. Then I build a small wrapper for each framework, so it is easy to plug into each one.

## Step 1: Core logic for API calls

First, I write the core logic that fetches and posts data. This part does not depend on any platform. You can use it anywhere.

### Core API logic

I define an `ApiService` class. It hides the details of fetching and posting data to an API:

```js
// api.js - Core API logic
export class ApiService {
  constructor(apiEndpoint, transport = fetch) {
    this.apiEndpoint = apiEndpoint;
    this.transport = transport; // Custom transport (e.g., fetch or axios)
  }

  async fetchData(params = {}) {
    const url = `${this.apiEndpoint}?${new URLSearchParams(params)}`;
    try {
      const response = await this.transport(url);
      if (!response.ok) throw new Error(`Error: ${response.statusText}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Fetch Error: ${error.message}`);
    }
  }

  async postData(data) {
    try {
      const response = await this.transport(this.apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`Error: ${response.statusText}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Post Error: ${error.message}`);
    }
  }
}
```

The `transport` argument lets you swap `fetch` for something else, like axios.

## Step 2: Shared state management

To keep state management platform-agnostic, I use a plain JavaScript class. It tracks three things: loading, data and error.

### State manager

Here is the `StateManager` class:

```js
// stateManager.js - Shared state manager
export class StateManager {
  constructor() {
    this.data = null;
    this.loading = false;
    this.error = null;
  }

  setLoading(loading) {
    this.loading = loading;
  }

  setData(data) {
    this.data = data;
  }

  setError(error) {
    this.error = error;
  }
}
```

## Step 3: Framework adapters

Now the core logic and state are ready. Next, I build one adapter per framework. Each adapter fits the way that framework handles state and side effects. For example, React uses hooks and Svelte uses stores.

### React adapter

In React, I use `useState` and `useEffect` to handle state and side effects. The `useData` hook wraps the core logic for React:

```js
// useData.js - React adapter
import { useState, useEffect } from "react";
import { ApiService } from "./api";
import { StateManager } from "./stateManager";

export function useData(apiEndpoint) {
  const [state] = useState(new StateManager());
  const api = new ApiService(apiEndpoint);

  useEffect(() => {
    const fetchData = async () => {
      state.setLoading(true);
      try {
        const data = await api.fetchData();
        state.setData(data);
      } catch (error) {
        state.setError(error);
      } finally {
        state.setLoading(false);
      }
    };

    fetchData();
  }, [apiEndpoint, state]);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
  };
}
```

### Svelte adapter

In Svelte, stores hold the state and update the UI on their own. So the adapter wraps each value in a `writable` store:

```js
// useData.js - Svelte adapter
import { writable } from "svelte/store";
import { ApiService } from "./api";
import { StateManager } from "./stateManager";

export function useData(apiEndpoint) {
  const state = new StateManager();
  const api = new ApiService(apiEndpoint);

  const data = writable(state.data);
  const loading = writable(state.loading);
  const error = writable(state.error);

  async function fetchData() {
    loading.set(true);
    try {
      const fetchedData = await api.fetchData();
      data.set(fetchedData);
    } catch (err) {
      error.set(err);
    } finally {
      loading.set(false);
    }
  }

  fetchData(); // Fetch data when the store is created

  return { data, loading, error };
}
```

### Vanilla JavaScript adapter

Plain JavaScript has no built-in state system. So I use callbacks. They tell your code when the data is loaded or when an error happens. Then you update the UI yourself.

```js
// useData.js - Vanilla JS adapter
import { ApiService } from "./api";
import { StateManager } from "./stateManager";

export function useData(apiEndpoint, onDataLoaded, onError) {
  const state = new StateManager();
  const api = new ApiService(apiEndpoint);

  async function fetchData() {
    state.setLoading(true);
    try {
      const data = await api.fetchData();
      state.setData(data);
      onDataLoaded(data); // Tell the app the data is loaded
    } catch (error) {
      state.setError(error);
      onError(error); // Tell the app something went wrong
    } finally {
      state.setLoading(false);
    }
  }

  fetchData();

  return state; // The app can read this state object
}
```

## Step 4: Test and publish

Once the core logic and adapters are done, you will want to:

1. Test the core logic (`ApiService` and `StateManager`) with a test framework like Jest.
2. Test each adapter in its own setting. Use React Testing Library for React, Svelte Testing Library for Svelte, and so on.
3. Package your library and publish it on npm.

## Conclusion

Split your code into two parts: a core layer that knows nothing about frameworks, and a small adapter for each framework. This gives you one utility that works in React, Svelte, Vue and even vanilla JavaScript.

The key is to keep framework details, like state and side effects, out of the core. The core only does the job that stays the same everywhere.

This way, you can use the same data-fetching logic in many apps. You do not have to worry about how each framework does things.

Happy coding!

*This post was first published on [Medium](https://blog.stackademic.com/how-to-build-a-platform-agnostic-hook-for-multiple-frameworks-3f6152bd8e73).*
