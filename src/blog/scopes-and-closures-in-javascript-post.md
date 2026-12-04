---
title: "Mastering Scopes and Closures in JavaScript"
description: "How var, let and const behave inside loops and setTimeout callbacks, and how scope and closures explain the results."
author: "Mahipat Jadav"
date: 2024-02-19
---

To really know JavaScript, you need to understand scope and closures. They matter most when you use `var`, `let` and `const`. You see the difference clearly inside loops and with timing functions like `setTimeout`. In this post I show how scope and closures change the way these variables behave in a `for` loop. I also show why `setTimeout` can give you results you do not expect.

## Scope in JavaScript

Scope decides where you can use a variable, function or object in your code. JavaScript has two main types of scope:

- **Global scope.** A variable declared outside any function or block is global. You can use it from any part of the code.
- **Local scope.** A variable declared inside a function, or inside a block with `let` or `const`, is local. You can only use it inside that function or block.

## `var`, `let` and `const`

- **`var`** is function-scoped. If you declare it outside any function, it is global. `var` has no block scope. This can cause strange results inside blocks like `for` loops.
- **`let` and `const`** are block-scoped. You can only use them inside the block where you declare them. `const` is like `let`, but it is for values you do not plan to change.

## Scope and closures in a `for` loop

In a `for` loop, a variable declared with `var` behaves differently from one declared with `let` or `const`. You notice this most when the loop runs async code, like `setTimeout`.

### `var` in a `for` loop with `setTimeout`

```js
for (var i = 0; i < 3; i++) {
  setTimeout(function () {
    console.log(i);
  }, 1000);
}
// 3
// 3
// 3
```

Here `var` puts `i` in the function scope, or the global scope if there is no function. The loop ends before any `setTimeout` callback runs. By then `i` is already 3. `var` has no block scope, so all the callbacks share the same `i`. That is why all of them print 3.

### `let` in a `for` loop with `setTimeout`

```js
for (let i = 0; i < 3; i++) {
  setTimeout(function () {
    console.log(i);
  }, 1000);
}
// 0
// 1
// 2
```

`let` is block-scoped. So each turn of the loop gets its own `i`. Each `setTimeout` callback keeps the `i` from its own turn. This works because of closures. So you get the output you expect: 0, 1, 2.

## What is a closure?

A closure is when an inner function can use the variables of the outer function around it. With loops and `setTimeout`, closures keep the value of the loop variable safe until the callback runs.

In the `let` example, each turn of the loop gets a new scope. Thanks to closures, each `setTimeout` callback can still read the `i` from its own turn.

## Why this matters

Know how `var`, `let` and `const` work with loops and async callbacks like `setTimeout`. It helps you avoid common mistakes in JavaScript. Use `let` in loops when each turn needs to keep its own value. This stops the bugs you often get when you use `var` without thinking. You also need to know how closures keep state. It is key to writing correct async code.

## Wrapping up

The difference between `var`, `let` and `const` comes down to scope and closures. These are basic ideas you need to use JavaScript well. Pick the right keyword when you declare a variable, mostly in loops and async code. Then your code will do what you expect. Modern JavaScript moves towards block-scoped `let` and `const`. That makes these ideas even more important if you want clear, fast and bug-free code.

Thank you so much for reading.

*This post was first published on [Medium](https://medium.com/@mjadav/mastering-scopes-and-closures-in-javascript-navigating-var-let-and-const-in-loops-and-async-a4233505d7f4).*
