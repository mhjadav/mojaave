---
title: "E2E testing with Cypress & Bitbucket Pipelines"
description: "How I set up Cypress, fixed the problems I hit, and ran E2E tests in a Bitbucket pipeline all the way to production."
author: "Mahipat Jadav"
date: 2021-06-20
---

This post is about my experience with Cypress. I set it up, wrote tests, ran them, fixed issues and fixed the test config. Then I set up a pipeline and shipped to production.

At **Noon**, we are a fast-moving team. Our product always changes and we run quick experiments. So we build new features and fix old issues at the same time. Unit tests help us check single components and modules. But a change in one module can still break another one. That is a problem if we miss it in regression testing.

This is where **end-to-end (E2E) testing** comes in. With a tool like Cypress, E2E tests help developers move forward without breaking old features. They also make life easy for QA. This matters a lot for us at Noon. It helps us ship quick experiments and important features fast and safely.

## What is E2E testing (with Cypress)?

Let's start with a quick refresher. An E2E test written with Cypress is:

> a set of commands that simulates an environment in code, then runs a set of steps that test a feature from start to end.

For example, to check the Noon login, we can write a test that does this:

1. Open https://noonacademy.com/login.
2. Select the country. (Only if the country code of the test phone number does not match the default country.)
3. Enter the phone number.
4. Enter the OTP.
5. Select a profile.
6. Check that it goes to the discovery page.

The test goes through each step to make sure everything works. If there is a breaking change or an error anywhere, the test fails. Then I know about it before I deploy the code.

Let's say next week a new feature comes: **Login with Google**. I already have an E2E test for the normal login flow. So I don't need to worry about many flows now. I just add one more test, and it is covered.

## Getting started with Cypress

Setting up Cypress is as easy as one add command. I use yarn in this post, but you can do the same with npm:

```bash
yarn add cypress
```

This adds the Cypress package and its dependencies to the `node_modules` folder in your root. Next, add commands for Cypress to the `scripts` object in your `package.json`. Then you can run:

```bash
yarn cypress:open
yarn cypress:run
yarn cypress run --record --key PRODUCT_KEY
```

- The first command opens the Cypress GUI.
- The second command runs Cypress in the command line.
- The third command records the test results on the Cypress dashboard. For this, you need to add `projectId` in `cypress.json`.

When you run Cypress for the first time, it adds the starter files it needs: some folders and a `cypress.json` file.

Here are the folders it creates:

- **fixtures**: to set test data and to stub API requests, so tests don't talk to the server.
- **integration**: your Cypress tests live here.
- **plugins**: to run some code when Cypress loads. Plugins run on load.
- **support**: for helper commands and helper events.

By default, the `cypress.json` file is empty (`{}`). You can fill it with this small config:

```json
{
  "chromeWebSecurity": false,
  "baseUrl": "http://localhost:2020",
  "userAgent": "testing",
  "blockHosts": ["*.google.com"],
  "projectId": ""
}
```

Here is what each line means:

1. `chromeWebSecurity`: turn off this security check so you can test a third-party iframe and read values from elements inside it.
2. `baseUrl`: the root URL of the app.
3. `userAgent`: useful when you want to skip some code during an E2E test.
4. `blockHosts`: block third-party hosts, like an analytics library or an error tracking library.
5. `projectId`: copy this value from the Cypress dashboard. You need it to record test results on the dashboard.

That's it! Cypress is up and running.

## Writing tests

Now it's time to add tests. But I will not focus on that here. Instead, here is a helpful link to the Cypress example recipes on GitHub. They are complete and very useful. Do check them out:

[https://github.com/cypress-io/cypress-example-recipes](https://github.com/cypress-io/cypress-example-recipes)

## Problems I faced, and how I fixed them

In this post I want to focus on the problems I hit with Cypress and how I fixed them. Let's start with the config.

### 1. A separate config for each environment (local dev, QA, remote dev)

1. Create a config file for each environment.
2. Add a plugin that reads the config file.
3. Update the Cypress config with the values from that file.

Use this plugin code to update the config:

```js
module.exports = (on, config) => {
  const file = config.env.configFile || 'development';
  return readConfigFile(file);
};
```

### 2. Testing third-party iframes

Reading elements inside a third-party iframe is a security issue. But if you want to write E2E tests for it, you can do it in Chromium-based browsers. Here is how:

1. Set `chromeWebSecurity: false`.
2. Install **cypress-iframe**. It has a method to check **iframeLoaded** and to find elements inside an iframe.
3. If you write tests for many browsers (Firefox, Chrome, IE), use the **skipOn** method. It skips the test in browsers that are not Chromium-based.

Here is an example that finds an input and types a value:

```js
cy.iframe('#cardNumber')
  .find('#checkout-frames-card-number')
  .type('1234567890123456')
  .should('have.value', '1234 5678 9012 3456');
```

### 3. Testing many flows on the same page

To check many features on the same page, you write a separate test for each one. For example, to check cash and credit card payments, you write two tests.

Cypress clears browser storage between tests. When that happens, the login token is cleared too. So you need to log in again.

To fix this, define Cypress commands that save and restore `localStorage`. Add them in **cypress/support/commands.js**. Then use them around each test:

```js
beforeEach(() => {
  cy.restoreLocalStorage();
});

afterEach(() => {
  cy.saveLocalStorage();
});
```

Now the login stays between two tests.

### 4. Login details and input values repeated in many test files

Fixtures are a great way to avoid this kind of repeat. For our use case, we just use the [basic fixture function](https://docs.cypress.io/api/commands/fixture#Arguments).

To avoid repeating values like the login phone number:

1. Create a JSON file inside the fixtures folder: **cypress/fixtures/phone-number.json**.

    ```json
    { "phone_number": "1234567890" }
    ```

2. Read the fixture file inside your test:

    ```js
    cy.fixture('phone-number').then((phoneNumber) => {
      console.log(phoneNumber);
    });
    ```

Now you don't need to repeat the phone number in many tests. Just load it with a fixture and use it.

### 5. Service worker registration

The service worker registration code threw errors and broke the app when Cypress ran. At Noon, we only test the main feature flows for now. So we don't need the service worker in E2E tests.

We fixed this by not running the service worker registration code in tests:

1. Add **userAgent** in **cypress.json**.
2. Check `navigator.userAgent` and skip the service worker code:

```js
if (navigator.userAgent.indexOf('testing') > -1) {
  // Running in Cypress: skip the service worker.
} else {
  // Register the service worker here.
}
```

### 6. Handling exceptions

This Cypress event is very helpful to stop app crashes when there is an exception. It returns `false` for any uncaught exception while the tests run.

Open **cypress/support/index.js** and add:

```js
Cypress.on('uncaught:exception', (err, runnable) => false);
```

### 7. Testing audio input with Cypress

Noon Academy is all about the classroom. The classroom runs on audio. So it is very important for us that the classroom feature works.

But how do you fake audio in your tests? There are browser flags that give a fake audio input.

Open **cypress/plugins/index.js** and add this code:

```js
on('before:browser:launch', (browser = {}, launchOptions) => {
  if (browser.family === 'chromium') {
    launchOptions.args.push('--use-fake-device-for-media-stream');
    launchOptions.args.push('--use-fake-ui-for-media-stream');
    launchOptions.args.push('--no-sandbox');
    launchOptions.args.push('--use-file-for-fake-audio-capture=cypress/fixtures/classroom-audio.wav');
  }
  return launchOptions;
});
```

## How to set up a Bitbucket pipeline for Cypress

This is super easy and very useful once it runs.

1. Use the Cypress Docker image:

    ```yaml
    image: cypress/base:10
    ```

2. Add the cache config. Don't forget the Cypress cache folder:

    ```yaml
    caches:
      - yarn
      - cypress
      - node
    ```

3. The cache is added, but Bitbucket does not know where to find it yet. So define the cache folders:

    ```yaml
    definitions:
      caches:
        yarn: $HOME/.cache
        cypress: $HOME/.cache/Cypress
    ```

4. Don't forget to run `yarn install --frozen-lockfile`. With this flag, the install does not change `yarn.lock`.

Now it's time to add the script that runs Cypress. But Cypress needs the web server up and running first. Here is how:

1. Install `start-server-and-test`.
2. Add the final command. It starts the server, runs Cypress and uploads the test results to the Cypress dashboard:

    ```bash
    yarn start-server-and-test start http://localhost:2020 cypress run --record --key PRODUCT_KEY
    ```

It's done. Now your pipeline is up and running.

Here is a sample Bitbucket config:

```yaml
image: cypress/base:10

pipelines:
  pull-requests:
    '**':
      - step:
          name: "E2E (Cypress) test"
          caches:
            - yarn
            - cypress
            - node
          script:
            - yarn install --frozen-lockfile
            - yarn start-server-and-test start http://localhost:2020 cypress run --record --key PRODUCT_KEY

definitions:
  caches:
    yarn: $HOME/.cache
    cypress: $HOME/.cache/Cypress
```

## End notes

We only just started E2E testing in our team at Noon Academy. But we can already see the benefits. It saves us time on debugging issues. We can use that time to build interesting and cool features.

I hope you learned something from this post. Good luck on your E2E journey. Thanks for reading!

We at Noon Academy believe in being bold, original and ambitious. If you love education and solving problems, email us at hrindia@noonacademy.com. Or ping me on [LinkedIn](https://linkedin.com/in/mhjadav) or [Twitter](https://twitter.com/mhjadav).

Follow Noon Academy on [Twitter](https://twitter.com/NoonEdu) or [Facebook](https://facebook.com/Noon.Academy.All).

*This post was first published on [Medium](https://medium.com/noon-academy/e2e-testing-with-cypress-bitbucket-pipelines-4ae19aca4d32).*
