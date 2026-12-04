---
title: "Context in JavaScript: A Guide to this, bind, call and apply"
description: "What this points to in a JavaScript function, and how bind, call and apply let you set it yourself."
author: "Mahipat Jadav"
date: 2024-03-03
---

Every JavaScript developer should know the `this` keyword. It goes hand in hand with three methods: `bind`, `call` and `apply`. Together they let you control what `this` points to when a function runs. This gives you a lot of freedom in how you run your functions. In this post I go through each one, with a small example for each.

## What is `this`?

In JavaScript, `this` is the context the current function runs in. Its value depends on how the function is called. So it can point to different objects at different times. Here are the common cases:

- **Global context.** Outside of any function, `this` is the global object. That is `window` in the browser and `global` in Node.js.
- **Inside a function.** The value depends on how the function was called. If you call it as a method on an object, `this` is that object.
- **Strict mode.** If a function is called without a context, `this` stays `undefined`.

## The `bind` method

`bind` makes a new function. When you call the new function, its `this` is the value you gave to `bind`. You can also give some arguments to `bind`. They go before any arguments you pass when you call the new function.

```js
const person = {
  name: "Ravi",
  introduce: function () {
    console.log(`Hello, my name is ${this.name}`);
  },
};

const boundIntroduce = person.introduce.bind({ name: "Rajesh" });
boundIntroduce(); // Hello, my name is Rajesh
```

The method lives on `person`, but `this` now points to the object we passed to `bind`.

## The `call` method

`call` runs a function with the `this` value you give it. You pass the other arguments one by one. Unlike `bind`, `call` runs the function right away.

```js
function introduce(language) {
  console.log(`Hello, my name is ${this.name} and I code in ${language}`);
}

const person = {
  name: "Ravi",
};

introduce.call(person, "JavaScript");
// Hello, my name is Ravi and I code in JavaScript
```

## The `apply` method

`apply` is like `call`. The only change is how you pass the arguments. `apply` takes them as one array.

```js
function introduce(language, hobby) {
  console.log(
    `Hello, my name is ${this.name}, I code in ${language} and I like ${hobby}`
  );
}

const person = {
  name: "Ravi",
};

introduce.apply(person, ["JavaScript", "cycling"]);
// Hello, my name is Ravi, I code in JavaScript and I like cycling
```

## Where you use them

- **Event handlers.** In a DOM event handler, `this` often points to the element that got the event. Use `bind` to make `this` point to the object you want when the handler runs.
- **Functional programming.** `call` and `apply` run a function right away with a given context. This is handy in functional programming patterns.
- **Inheritance.** You can use them to call a parent constructor function from a child constructor function.

## Wrapping up

To be good at JavaScript, you need to know `this` and how `bind`, `call` and `apply` work. They let you control the context a function runs in. This makes your code more flexible and easier to maintain. Once you get them, you can write shorter and clearer code. You also stay in control of the scope and context of your functions.

Thank you so much for reading.

*This post was first published on [Medium](https://medium.com/@mjadav/context-in-javascript-a-comprehensive-guide-to-this-bind-call-and-apply-34f0272a07bb).*
