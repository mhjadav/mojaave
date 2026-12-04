---
title: "Build a blog with React, Wordpress using Gatsby"
description: "Build a blog in 10 steps with Gatsby and React, pull posts from WordPress, host it on Netlify and rebuild it on every new post."
date: 2018-10-21
author: "Mahipat Jadav"
---

Earlier this month I wanted to build a static site with a blog on it. I searched online and found a new tool that was trending: Gatsby.

At first I thought it would take a lot of time to learn and build. But I decided to give it a try. The Gatsby docs are so good that they made my life super easy. They are easy to follow even if you are new to this.

If you don't know Gatsby: it is a static site generator, and it uses React. If you are a fan of React, you will love Gatsby.

The key thing about Gatsby is this. You can connect it to any data source and sync the data locally. Then you query that data with a local GraphQL schema and create pages from it. [Read more on the Gatsby site](https://www.gatsbyjs.org/).

Now back to why I am writing this post. Let's create a blog in 10 steps with Gatsby, using WordPress as the data source.

## Step 1: Install the Gatsby CLI

Install the [Gatsby CLI](https://www.gatsbyjs.org/docs/).

## Step 2: Create a new site

Run:

```bash
gatsby new gatsby-example-site
```

This creates a folder with Gatsby starter code. It has a basic page to start with and some config files: `gatsby-config.js`, `gatsby-node.js`, `gatsby-browser.js` and `gatsby-ssr.js`. We don't need all of them. We will see more in the next steps. For now, keep them all as they are.

## Step 3: Run the site

```bash
cd gatsby-example-site
gatsby develop
```

Your site is up and running at [http://localhost:8000/](http://localhost:8000/).

Wow! Let's put some data in it.

## Step 4: Turn on the WordPress JSON API

Next, we fetch data from WordPress with the WordPress JSON API.

To turn on the JSON API:

1. Go to [https://developer.wordpress.com/apps/new/](https://developer.wordpress.com/apps/new/).
2. Fill in all the fields and create an app.
3. Go to [https://developer.wordpress.com/apps](https://developer.wordpress.com/apps).
4. Open your app and scroll to the bottom of the page.

In the **OAuth Information** section you will find all the auth info. We use it in the next step.

## Step 5: Add your keys to a .env file

Create a `.env` file in the root of your project. This keeps your auth info in one shared config file. I will not go into the details here.

Add your keys. You can use any key names. These are the names I like:

```bash
WORDPRESS_USERNAME=your-wordpress-id
WORDPRESS_PASSWORD=your-password
WORDPRESS_SECRET=client-secret-from-the-oauth-section
WORDPRESS_CLIENTID=client-id-from-the-oauth-section
```

Yo! You are now ready to pull data. Let's set it up.

## Step 6: Add and set up the plugins

Add the Gatsby WordPress plugin and the image plugins. We will use the image plugins later.

```bash
yarn add gatsby-image gatsby-plugin-sharp gatsby-transformer-sharp gatsby-source-wordpress
```

Once the plugins are added, let's set them up. Open `gatsby-config.js`.

You will see some plugins are already there:

- `gatsby-plugin-react-helmet`: used to create site metadata.
- `gatsby-plugin-manifest`: used to create a `manifest.json` file.
- `gatsby-plugin-offline`: used to add a service worker. Now your site is a PWA.

Keep these as they are. We will add new plugins to the list.

To read env variables in a JS file, you need `dotenv`:

```bash
yarn add dotenv
```

Add this at the top of `gatsby-config.js`:

```js
require('dotenv').config({
  path: '.env',
});
```

Then add this to the `plugins` list in `gatsby-config.js`:

```js
{
  resolve: 'gatsby-source-wordpress',
  options: {
    baseUrl: 'nxdigital.wordpress.com',
    protocol: 'https',
    hostingWPCOM: true,
    useACF: false,
    auth: {
      wpcom_app_clientSecret: process.env.WORDPRESS_SECRET,
      wpcom_app_clientId: process.env.WORDPRESS_CLIENTID,
      wpcom_user: process.env.WORDPRESS_USERNAME,
      wpcom_pass: process.env.WORDPRESS_PASSWORD,
    },
    verboseOutput: false,
    searchAndReplaceContentUrls: {
      sourceUrl: 'https://nxdigital.wordpress.com',
      replacementUrl: 'https://nxdigital.com.au',
    },
  },
},
'gatsby-transformer-sharp',
'gatsby-plugin-sharp',
```

I will not explain each field here. You can find them in the [gatsby-source-wordpress docs](https://www.gatsbyjs.org/packages/gatsby-source-wordpress/).

Here are the changes you need to make:

1. Change `baseUrl` to your WordPress site URL. Also change it in `searchAndReplaceContentUrls`.
2. If you used the same key names in your `.env` file, keep everything else as it is. If not, use your own key names.

Now you are ready to fetch data. Run:

```bash
gatsby develop
```

You will see some logs in your console like the ones below. If you don't, check your auth info and the other config.

```bash
success onPreBootstrap - 0.012 s
⠐ source and transform nodes -> wordpress__wp_v2 fetched : 1
⠂ source and transform nodes -> wordpress__wp_nxdigital.wordpress.com fetched: 1
⠐ source and transform nodes -> wordpress__POST fetched : 3
⠈ source and transform nodes -> wordpress__PAGE fetched : 3
…more
```

## Step 7: Check your data

Let's check that you got the right data. Go to [http://localhost:8000/___graphql](http://localhost:8000/___graphql).

Are you wondering what this is? It is GraphiQL, a tool to write and test GraphQL queries. It has many other features too, but I will not go into them.

Here is a sample query:

```graphql
{
  allWordpressPost(sort: { fields: [date] }) {
    edges {
      node {
        title
        content
        excerpt
        date(formatString: "DD, MMM")
        categories {
          id
          name
        }
        tags {
          id
          name
        }
        author {
          name
          description
          avatar_urls {
            wordpress_48
          }
        }
        slug
      }
    }
  }
}
```

If everything looks fine, let's paint it.

## Step 8: Create the blog page and post page

Now we create a blog page and a post page.

1. Add a `blog.js` file in the `pages` folder. Here is [sample code for the blog page](https://github.com/mhjadav/wordpress-blog-gatsby/blob/master/src/pages/blog.js).
2. Create a `templates` folder inside `src`.
3. Add a `post.js` file in `templates`. Here is [sample code for the post page](https://github.com/mhjadav/wordpress-blog-gatsby/blob/master/src/templates/post.js).

To create the post pages, we use the `createPages` API in `gatsby-node.js`. The `createPages` API gives you a `graphql` function. You use it to query data.

You may wonder where the data comes from. In the `onPreBootstrap` step, Gatsby fetched the data from WordPress. Now you can run queries against the local WordPress GraphQL schema. I will write another post with more details on this.

Here is [sample code for gatsby-node.js](https://github.com/mhjadav/wordpress-blog-gatsby/blob/master/gatsby-node.js).

If you want the same HTML, copy the styles and other code you need from the [wordpress-blog-gatsby repo](https://github.com/mhjadav/wordpress-blog-gatsby).

Run:

```bash
gatsby develop
```

Go to [http://localhost:8000/blog/](http://localhost:8000/blog/).

Boom! Your blog is ready to go live.

## Step 9: Host the blog on Netlify

First, commit your code to Git. If you are new to Git, follow this guide: [Adding an existing project to GitHub using the command line](https://help.github.com/articles/adding-an-existing-project-to-github-using-the-command-line/).

Now let's host your blog on Netlify.

1. If you are new to Netlify, create an account at [https://app.netlify.com/](https://app.netlify.com/). I use GitHub to log in. You can use any method you like.
2. Click the "New site" button at the top and link your Git account.
3. You will see your repos listed. Pick your repo.
4. Before you click "Deploy site", add your env variables. Open the advanced section and add every variable from your `.env` file. You can add many variables here.
5. Click "Deploy site".

Boom! Your blog is live.

## Step 10: Rebuild the site on every new post

Now you may wonder: what happens when I publish a new post on WordPress?

We have a fix for that too.

First, create a build hook on Netlify:

1. Go to **Settings > Build & deploy > Build hooks**. For my site, the link was [https://app.netlify.com/sites/wordpress-gatsby/settings/deploys#build-hooks](https://app.netlify.com/sites/wordpress-gatsby/settings/deploys#build-hooks).
2. Click "Add build hook".
3. Enter a name and create it.
4. Copy the hook URL.

Then add a webhook on WordPress:

1. Go to **Settings > Webhooks**. For my blog, the link was [https://mojaave.wordpress.com/wp-admin/options-general.php?page=webhooks](https://mojaave.wordpress.com/wp-admin/options-general.php?page=webhooks).
2. Click "Add new webhook".
3. Select "publish post".
4. Select "ID".
5. Enter the URL you created on Netlify.

And you are done. Now your site stays in sync with your WordPress posts.

I hope this is useful to you.

- GitHub: [mhjadav/wordpress-blog-gatsby](https://github.com/mhjadav/wordpress-blog-gatsby)
- Demo: [wordpress-gatsby.netlify.com/blog](https://wordpress-gatsby.netlify.com/blog/)
- Follow me on [Twitter](https://twitter.com/mhjadav)

I will write another post on how to add React Helmet for post meta info, turn on the service worker, add a sitemap and more.

Thanks for reading!

*This post was first published on [Medium](https://medium.com/@mjadav/build-a-blog-with-react-wordpress-using-gatsby-4cdfb6ce2004).*
