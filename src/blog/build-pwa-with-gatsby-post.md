---
title: "Build PWA with Gatsby"
description: "Turn a Gatsby site into a PWA with a manifest and a service worker, then add meta tags, a sitemap and robots.txt."
author: "Mahipat Jadav"
date: 2018-12-10
---

PWA is a trending word. Everyone wants to build a PWA. But why? Let's find the answer today by building one.

A PWA needs two main things: a web app manifest and a service worker. Your app must also be served over HTTPS. In this post I show how to add both to a Gatsby app. After that, the app works well even without internet.

Before you start, go through the [PWA checklist](https://developers.google.com/web/progressive-web-apps/checklist). Also look at [Lighthouse](https://developers.google.com/web/tools/lighthouse/). It shows a PWA score for your app. We will check the Lighthouse score of our app at the end.

I will not talk about the benefits of PWA here. You can read more in these posts:

- [A beginner's guide to progressive web apps](https://appinstitute.com/a-beginners-guide-to-progressive-web-apps/)
- [Progressive web apps in the Gatsby docs](https://www.gatsbyjs.org/docs/progressive-web-app/)

## Set up the project

First, install the Gatsby CLI on your system:

```bash
npm install --global gatsby-cli
```

Next, create a new project. I use the same project I built in my [last post](/blog/build-a-blog-with-react-wordpress-using-gatsby-post/):

```bash
gatsby new wordpress-blog-pwa https://github.com/mhjadav/wordpress-blog-gatsby
```

To run this blog, you need a `.env` file with the login details of a WordPress blog. I covered those setup steps in the last post.

Once you clone the repo, open `gatsby-config.js`. This is the config file for a Gatsby project. Gatsby uses it at different stages of the build. We will add Gatsby plugins here to do two jobs:

- `gatsby-plugin-manifest` creates the manifest file.
- `gatsby-plugin-offline` adds the service worker.

## Add a web app manifest

The web app manifest tells the browser some facts about your web app. If the manifest is there, a user can save the app to their home screen. They will get an "Add to Home Screen" popup.

`gatsby-plugin-manifest` creates this file for you. Here is a sample plugin config:

```js
{
  resolve: 'gatsby-plugin-manifest',
  options: {
    name: 'Wordpress Blog PWA',
    short_name: 'Blog PWA',
    start_url: '/blog',
    background_color: '#1d69ab',
    theme_color: '#1d69ab',
    display: 'standalone',
    icon: path.join(__dirname, 'src/images/logo.png'),
  },
},
```

Here is what each option does:

- `name`: used in the app install prompt.
- `short_name`: used on the home screen, the launcher, or any place with little space.
- `start_url`: the page to load when the app opens from the home screen. This stops the wrong page from loading.
- `background_color`: used on the splash screen when the app opens.
- `theme_color`: the theme color of the web app.
- `display`: changes the browser UI when the app opens. You can pick one of four values: `fullscreen`, `standalone`, `minimal-ui` or `browser`. We use `standalone` to show the "Add to Home Screen" prompt.
- `icon`: these icons are used on the home screen, in the app launcher, in the task switcher and on the splash screen. Give one big image and the plugin creates the set of icons you need.

There are more options. Read the [web app manifest guide](https://developers.google.com/web/fundamentals/web-app-manifest/) to learn about each one.

Now run:

```bash
yarn build
```

When it is done, open `public/manifest.webmanifest`. You will see all the options in the file, plus a set of icons.

Great! We are one step closer.

## Add a service worker

A service worker gives your web app offline support. It helps the app load even on a bad network. The service worker runs in the background. It also supports push notifications and background sync.

With Gatsby, adding a service worker is super easy. Add `gatsby-plugin-offline` to the plugin list in `gatsby-config.js`, and you are done.

But one important thing: add `gatsby-plugin-offline` as the **last** plugin in the list. Then the service worker will not miss any file it needs.

Run:

```bash
gatsby build
```

When it is done, check `public/sw.js`. If the service worker file is there, you are done.

Now run:

```bash
gatsby serve
```

You will see a prompt to add the web app to the home screen.

![Browser prompt asking to add the web app to the home screen](https://miro.medium.com/v2/resize:fit:700/1*5g3-s6PCOJD1a1O9p-pW_w.png)

Click "Add":

![The web app after it is added to the home screen](https://miro.medium.com/v2/resize:fit:700/1*5T8QexNbJxqrrHCd8RBwQg.png)

Wow! The PWA is ready. You will feel the difference between the app with a service worker and without one. Now the app runs even with no network. That's so cool. Try to move between pages and you will see it.

## Add meta tags with React Helmet

Now let's add some info to the app for viewers and for SEO. To add meta tags, you need these plugins. They are already in the project:

```bash
gatsby-plugin-react-helmet react-helmet
```

In `gatsby-config.js` you will find `gatsby-plugin-react-helmet`.

Now open `layout.js`. You will find a `<Helmet>` tag. You use it to add a title, a description, an image, other meta tags, any header tags and a lot more.

```jsx
<Helmet
  title={data.site.siteMetadata.title}
  meta={[
    { name: 'description', content: 'Convert your wordpress blog to pwa using gatsby' },
    { name: 'keywords', content: 'wordpress, gatsby, blog, pwa' },
  ]}
>
  <html lang="en" />
</Helmet>
```

Search engines use this metadata in the head to place your app in results. So it is very important to add it. It is also good for viewers. When your site is shared on another site or shows in a search engine, it shows useful info.

You can add Helmet in any component. Let's say you want the blog post title as the page title. You also want a meta description just for that post:

```jsx
<Helmet
  title={post.title}
  meta={[
    { name: 'description', content: post.excerpt },
  ]}
/>
```

Add this in the `post.js` template. Now each post has its own meta info.

## Add a sitemap and robots.txt

Now you may think: "I am ready to add my app to search engines. I need a sitemap and a robots.txt."

Gatsby has two great plugins for this:

- `gatsby-plugin-sitemap` creates a sitemap with all the links in the app. This includes the blog post links.
- `gatsby-plugin-robots-txt` creates a robots.txt with the options you need, like `userAgent` and `disallow`.

```js
'gatsby-plugin-sitemap',
{
  resolve: 'gatsby-plugin-robots-txt',
  options: {
    host: siteUrl,
    sitemap: `${siteUrl}/sitemap.xml`,
    policy: [{ userAgent: '*', disallow: '' }],
  },
},
```

Run:

```bash
gatsby build
```

When it is done, look in the `public` folder. You will find `robots.txt` and `sitemap.xml`. Wow! It's magic.

## Lighthouse score

The PWA score is 97. I am missing some points. I will check them and make it 100.

![Lighthouse report for the app showing a PWA score of 97](https://miro.medium.com/v2/resize:fit:700/1*X4O8ndQ4vLWi-_VdOZWaqA.png)

Yo! The PWA, Helmet, sitemap and robots.txt are all done. The app is ready to launch.

I hope this post is useful to you in some way.

- GitHub: [mhjadav/wordpress-blog-gatsby](https://github.com/mhjadav/wordpress-blog-gatsby)
- Demo: [wordpress-gatsby.netlify.com/blog](https://wordpress-gatsby.netlify.com/blog/)
- Follow me on [Twitter](https://twitter.com/mhjadav)

Thanks for reading!

*This post was first published on [Medium](https://medium.com/@mjadav/build-pwa-with-gatsby-9cbaa3ee93cc).*
