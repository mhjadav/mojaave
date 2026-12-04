---
title: "How to build website using Gatsby JS theme?"
description: "Build a fast, offline-ready, SEO-friendly website in a few steps with a Gatsby theme. You only add the content."
author: "Mahipat Jadav"
date: 2019-09-18
---

If you are a developer, you must have heard about Gatsby. Gatsby is a static site generator. Today I show how you can use a Gatsby theme to build a website very fast.

This post is for everyone who just wants to spend their time on content. Someone else has already done the website work. That is the idea of a Gatsby theme. It is a fresh new concept. It helps you build a very fast, offline-ready, SEO-friendly website in a few steps.

Let's start building the website.

## Before you start

I assume you have these installed on your machine:

- [Node.js](https://nodejs.org/en/download/)
- The Gatsby CLI: `npm install -g gatsby-cli`

## Step 1: Create package.json

```bash
npm init -y
```

This creates a `package.json` file with some default values.

Add these scripts to `package.json`. They let you run and build the app with Gatsby commands:

```json
"scripts": {
  "build": "gatsby build",
  "develop": "gatsby develop",
  "serve": "gatsby serve",
  "clean": "gatsby clean"
},
```

## Step 2: Install dependencies

The main dependencies for a Gatsby site are `gatsby`, `react` and `react-dom`:

```bash
npm install gatsby react react-dom
```

## Step 3: Install a theme

Pick a theme from the [Gatsby plugin library](https://www.gatsbyjs.org/plugins/).

In this post I use [@mhjadav/gatsby-theme-cv](http://npmjs.com/package/@mhjadav/gatsby-theme-cv) as the example theme. You can use any theme you like.

```bash
npm install @mhjadav/gatsby-theme-cv
```

## Step 4: Create gatsby-config.js

Create a file named `gatsby-config.js` in the root folder.

## Step 5: Add the theme to the config

Now add the theme to the Gatsby config file. Here is the [sample config file](http://github.com/nirlom-team/gatsby-theme-cv/blob/master/sample/gatsby-config.js).

You need to set two things here.

First, the theme name. This is the theme you want to use. The theme does all the template work, like rendering, creating pages and building the app.

```js
resolve: '@mhjadav/gatsby-theme-cv',
```

Second, the options the theme needs. In our example, we only need `contentPath` and `basePath`:

```js
options: {
  contentPath: 'data',
  basePath: '/',
},
```

Your website is almost ready to go live. Now it's your turn. Let's add content.

## Step 6: Add your content

Create a `data` folder in the root folder. We use `data` because we set it as the content path.

This theme uses a JSON content transformer, so we add a JSON file. Use the file type that your theme asks for.

Create a JSON file in the `data` folder. You can give it any name. Here is a [sample JSON file](https://github.com/nirlom-team/gatsby-theme-cv/blob/master/sample/data/cv.json).

Add an `images` folder if your theme needs one. This theme needs it, so create an `images` folder and add your images.

Add your content like in the example code.

Yo yo! Your content is ready. Your website is ready to go live. Let's run it.

## Step 7: Run and build the website

Run:

```bash
gatsby develop
```

Then open [http://localhost:8000](http://localhost:8000).

Yippee! Your website is ready.

Run this command to make a production build:

```bash
gatsby build
```

Your static site is now in the `public` folder in the root. You can push the content of the `public` folder to any hosting server you like.

I will write another post on how to host a site with Netlify or a similar service in a few simple steps.

I hope this is useful to you.

- GitHub: [nirlom-team/gatsby-theme-cv](https://github.com/nirlom-team/gatsby-theme-cv)
- Demo: [cv.mojaave.com](https://gatsby-theme-cv.netlify.com/)
- Follow me on [Twitter](https://twitter.com/mhjadav)

*This post was first published on [Medium](https://medium.com/@mjadav/how-to-build-website-using-gatsby-js-theme-a661df572fe2).*
