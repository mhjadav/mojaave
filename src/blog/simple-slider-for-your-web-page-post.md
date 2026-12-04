---
title: "Simple slider for your web page"
description: "There are tons of slider plugins, but each one brings lots of extra code. This post builds a simple slider with very little code."
author: "Mahipat Jadav"
date: 2019-04-25
---

There are tons of plugins to add a slider to your web app. But each one comes with lots of extra code, and often we don't need all of it. So here I will show you how to build a slider in a few simple steps.

## The main parts

- Container
- Navigation
- Slider item wrapper
- Slider item list

Now let's add them to the page one by one.

## The container

First, create the main container. It holds all the other elements.

```html
<div class="container"></div>
```

Here is the CSS for the container:

```css
.container {
  display: flex;
  flex-flow: row nowrap;
  align-items: stretch;
}
```

Did you notice the container uses flex? Flex has made life much easier for web designers. To learn flex in more detail, read [A Guide to Flexbox](https://css-tricks.com/snippets/css/a-guide-to-flexbox/).

## Navigation and wrapper

Next, add the children to the main container: the navigation arrows and the slider item wrapper.

Left arrow:

```html
<div class="navigation left-arrow" onclick="prevClick()">←</div>
```

Right arrow:

```html
<div class="navigation right-arrow" onclick="nextClick()">→</div>
```

Slider wrapper:

```html
<div class="wrapper"></div>
```

The arrows already have a class and a click event. Now it's time to add the CSS:

```css
.navigation {
  flex: 1 1 5%;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.left-arrow {
  justify-content: flex-end;
}

.right-arrow {
  justify-content: flex-start;
}

.wrapper {
  flex: 1 1 90%;
  overflow: hidden;
}
```

And here are the JavaScript functions for the left and right arrow clicks:

```js
function prevClick() {}
function nextClick() {}
```

We keep them empty for now. We will fill them in after we add the slider items.

## Slider items

Put the list inside the wrapper. Add an image URL of your choice to each item.

```html
<ul class="slider">
  <li class="slider-item" style="background-image: url('your-image-1.jpg')"></li>
  <li class="slider-item" style="background-image: url('your-image-2.jpg')"></li>
  <li class="slider-item" style="background-image: url('your-image-3.jpg')"></li>
</ul>
```

Here is the CSS for the slider items:

```css
.slider {
  transition: transform 1s ease-in-out;
  list-style-type: none;
  white-space: nowrap;
  margin: 0;
  padding: 0;
}

.slider-item {
  display: inline-block;
  width: 100%;
  height: 250px;
  background-size: cover;
  background-position: 50% 50%;
}
```

## Make it slide

Yo! The slider design is ready. But it does not slide yet. Let's add some JavaScript to make it move.

```js
const getElement = (selector) => {
  return document.querySelector(selector);
};

const getElements = (selector) => {
  return document.querySelectorAll(selector);
};

let position = 0;
const slider = getElement(".slider");
const sliderWrapper = getElement(".wrapper");
const totalItems = getElements(".slider-item").length;

const setTransform = () => {
  slider.style["transform"] =
    "translate3d(" + (-position * slider.offsetWidth - position * 3) + "px,0,0)";
};

function prevClick() {
  position = Math.max(position - 1, 0);
  setTransform();
}

function nextClick() {
  position = Math.min(position + 1, totalItems - 1);
  setTransform();
}

window.addEventListener("resize", setTransform);
```

Wow, the images slide now. You see how easy it is to build a slider. If you have any questions, leave a comment.

See the demo on CodePen: [Simple Slider](https://codepen.io/mhjadav/pen/WggLjX/).

Feel free to reach out to me on Twitter [@mhjadav](https://twitter.com/mhjadav).

Thanks for reading!

*This post was first published on [Medium](https://medium.com/@mjadav/simple-slider-for-your-web-page-50115fbebc61).*
