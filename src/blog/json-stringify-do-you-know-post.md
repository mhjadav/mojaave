---
title: "JSON.stringify: Do you know?"
description: "Last week I came across some wonderful uses of the stringify method. Here is what I learned about its replacer and space parameters."
author: "Mahipat Jadav"
date: 2020-06-28
---

Last week I found some great uses of the `stringify` method. I want to share what I learned. If you know JavaScript, you have used this method at least once. But do you know how many ways you can use it? Let's take a look.

## 1. Convert an object or value to a JSON string

```js
const obj = { a: 1, b: 2, c: 3 };
const objString = JSON.stringify(obj);
const arr = [1, 2, 3];
const arrString = JSON.stringify(arr);

console.log("Object", objString); // Object {"a":1,"b":2,"c":3}
console.log("Array", arrString);  // Array [1,2,3]
```

This is how we mostly use `stringify`. But there is more to it.

## 2. The second parameter is the replacer

The second parameter is an array or a function. It is called the replacer.

### Replacer as an array

The keys in the array decide which values stay. Use it when you want only some items in the JSON string.

```js
const obj = { a: 1, b: 2, c: 3 };
const objReplacer = JSON.stringify(obj, ["a"]);

console.log("Replacer", objReplacer); // Replacer {"a":1}
```

Only `a` is kept. If the value you stringify is an array, the array replacer does nothing.

### Replacer as a function

The value the function returns is used as the new value. If it returns `undefined`, that key is left out.

```js
function replacer(key, value) {
  if (value > 2) {
    return undefined;
  }
  return value;
}

const obj = { a: 1, b: 2, c: 34, d: 0, e: 20 };
console.log(JSON.stringify(obj, replacer)); // {"a":1,"b":2,"d":0}
```

Every value above 2 is gone. With an array, the result is a bit different:

```js
const arr = [1, 2, 34, 0, 20];
console.log(JSON.stringify(arr, replacer)); // [1,2,null,0,null]
```

The array keeps its length. The removed values become `null`. Keep this in mind when you convert arrays.

## 3. The third parameter is space

It takes a string or a number.

With a string, that string is put before each line, at each level. It does not have to be spaces:

```js
console.log(JSON.stringify({ a: 1, b: 2 }, null, "abcd"));
// {
// abcd"a": 1,
// abcd"b": 2
// }
```

With spaces or a tab, you get normal indentation:

```js
console.log(JSON.stringify({ a: 1, b: 2 }, null, "    "));
console.log(JSON.stringify({ a: 1, b: 2 }, null, "\t"));
// {
//     "a": 1,
//     "b": 2
// }
```

With a number, you get that many spaces:

```js
console.log(JSON.stringify({ a: 1, b: 2 }, null, 4));
// {
//     "a": 1,
//     "b": 2
// }
```

That's it for now. I hope this is useful to you. If it is, please share it :)

*This post was first published on [Medium](https://medium.com/@mjadav/json-stringify-do-you-know-813656acb220).*
