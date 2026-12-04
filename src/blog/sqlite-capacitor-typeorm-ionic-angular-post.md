---
title: "Integrate SQLite, Capacitor and TypeORM in an Ionic Angular app"
description: "Build a Todo app with Ionic and Angular, and store data on the device with SQLite through Capacitor and TypeORM."
author: "Mahipat Jadav"
date: 2024-04-15
---

In this guide I build a simple Todo app. The front end uses Ionic and Angular. The data lives in SQLite on the device. Capacitor gives us access to SQLite, and TypeORM lets us talk to the database with plain classes.

This mix is a good base for cross-platform mobile apps. You write web code and still get native speed. At Enterprise Minds we built and shipped an app for a leading automobile customer with this same stack.

## What you need

Before you start, install these on your machine:

- Node.js (the LTS version is best)
- Ionic CLI: `npm install -g @ionic/cli`
- A code editor you like (for example, Visual Studio Code)

## Step 1: Set up the Ionic Angular project

1. Create a new Ionic project:

```bash
ionic start todoApp tabs --type=angular
```

Pick "Angular" when it asks for a framework. Pick the "tabs" template to keep things simple.

2. Go into the project folder:

```bash
cd todoApp
```

3. Add Capacitor to the project for native features:

```bash
ionic integrations enable capacitor
npx cap init todoApp com.example.todoApp
```

Change `todoApp` and `com.example.todoApp` to your own app name and app ID.

## Step 2: Add SQLite with Capacitor

Install the Capacitor Community SQLite plugin:

```bash
npm install @capacitor-community/sqlite
npx cap sync
```

This plugin lets your Ionic app work with SQLite databases.

## Step 3: Add TypeORM

Install TypeORM and SQLite3:

```bash
npm install typeorm sqlite3
```

These packages let you use TypeORM with SQLite in the project.

## Step 4: Set up SQLite and TypeORM in Ionic

1. Create a service for the SQLite work:

```bash
ionic generate service services/sqlite
```

Now set up TypeORM in the new `sqlite.service.ts`. It opens a connection to the SQLite database. It also lists the entities, which describe the shape of the database.

```ts
import { Injectable } from '@angular/core';
import {
  CapacitorSQLite,
  SQLiteConnection,
} from '@capacitor-community/sqlite';
import { DataSource } from 'typeorm';
import { Todo } from '../entities/todo.entity';

@Injectable({
  providedIn: 'root',
})
export class SQLiteService {
  private sqliteConnection: SQLiteConnection | null = null;
  private dbConnection: DataSource | null = null;

  constructor() {}

  async initializeDatabase(dbName: string, passphrase: string): Promise<void> {
    try {
      // Open or create DB
      this.sqliteConnection = new SQLiteConnection(CapacitorSQLite);
      // Set encryption passphrase
      const isSecretStored = await this.sqliteConnection.isSecretStored();
      if (!isSecretStored) {
        await this.sqliteConnection.setEncryptionSecret(passphrase);
      }

      this.dbConnection = new DataSource({
        type: 'capacitor',
        database: dbName,
        driver: this.sqliteConnection,
        mode: 'secret',
        logging: true,
        entities: [Todo],
      });
      this.dbConnection = await this.dbConnection.initialize();
      this.dbConnection.synchronize(true);
    } catch (error) {
      console.error('Failed to initialize the database:', error);
    }
  }

  async changePassphrase(
    oldPassphrase: string,
    newPassphrase: string
  ): Promise<void> {
    try {
      await this.sqliteConnection?.changeEncryptionSecret(
        oldPassphrase,
        newPassphrase
      );
    } catch (error) {
      console.error('Failed to change passphrase:', error);
    }
  }
}
```

This service opens a connection to the SQLite database. Then it syncs the database tables with your entities.

2. Start the encrypted database in your app.

You must give a passphrase when you open the database. Keep this passphrase safe. You can use environment variables or a secure storage tool. Here is how you can start the encrypted database from the app component:

```ts
import { Component, OnInit } from '@angular/core';
import { SQLiteService } from './services/sqlite.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit {
  constructor(private sqliteService: SQLiteService) {}

  async ngOnInit() {
    // Example passphrase - ensure you use a secure method to generate and store this
    const passphrase = 'securepassphrase';
    await this.sqliteService.initializeDatabase('mySecureDB', passphrase);
  }
}
```

## Step 5: Define the Todo entity

1. Create an entity for Todo items. TypeORM uses entities to map class fields to database columns:

```bash
mkdir src/app/entities
touch src/app/entities/todo.entity.ts
```

2. Define the Todo entity in `todo.entity.ts`:

```ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({
  name: 'TODO',
})
export class Todo {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column()
  completed!: boolean;
}
```

## Step 6: Add the CRUD methods

CRUD means create, read, update and delete. Add these methods to `sqlite.service.ts`:

```ts
async addTodo(todo: Partial<Todo>) {
  return this.dbConnection?.manager.save(Todo, todo);
}

async getTodos() {
  return this.dbConnection?.manager.find(Todo);
}

async deleteTodo(id: number) {
  return this.dbConnection?.manager.delete(Todo, id);
}
```

## Step 7: Build the UI

1. Create the Todo page.

You need a page where users manage their todos. If you started with the tabs template, you can use one tab for todos. If not, make a new page:

```bash
ionic generate page pages/todos
```

2. Change the Todo page template.

Open `todos.page.html` in the `pages/todos` folder. Replace its content with the code below. It gives a simple screen to list todos, add new ones, mark them done, or delete them.

```html
<ion-header>
  <ion-toolbar>
    <ion-title>Todos</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content>
  <ion-list>
    <ion-item *ngFor="let todo of todos">
      <ion-label>{{ todo.title }}</ion-label>
      <ion-checkbox slot="start" [(ngModel)]="todo.completed"></ion-checkbox>
      <ion-button slot="end" color="danger" (click)="deleteTodo(todo.id)">
        Delete
      </ion-button>
    </ion-item>
  </ion-list>

  <ion-item>
    <ion-input [(ngModel)]="newTodoTitle" placeholder="Add a new todo..."></ion-input>
    <ion-button slot="end" (click)="addTodo()">Add</ion-button>
  </ion-item>
</ion-content>
```

3. Update the Todo page component.

Now let's add the logic in `todos.page.ts`. Import `SQLiteService` and call its methods to add, fetch and delete todos. Your component can look like this:

```ts
import { Component, OnInit } from '@angular/core';
import { SQLiteService } from '../../services/sqlite.service';
import { Todo } from '../../entities/todo.entity';

@Component({
  selector: 'app-todos',
  templateUrl: './todos.page.html',
  styleUrls: ['./todos.page.scss'],
})
export class TodosPage implements OnInit {
  todos: Todo[] = [];
  newTodoTitle: string = '';

  constructor(private sqliteService: SQLiteService) {}

  async ngOnInit() {
    await this.fetchTodos();
  }

  async fetchTodos() {
    this.todos = (await this.sqliteService.getTodos()) || [];
    console.log(this.todos);
  }

  async addTodo() {
    if (!this.newTodoTitle.trim()) return;
    await this.sqliteService.addTodo({ title: this.newTodoTitle, completed: false });
    this.newTodoTitle = ''; // Reset input
    await this.fetchTodos(); // Refresh list
  }

  async deleteTodo(id: number) {
    await this.sqliteService.deleteTodo(id);
    await this.fetchTodos(); // Refresh list
  }
}
```

Make sure `getTodos`, `addTodo` and `deleteTodo` exist in your `SQLiteService`, as shown in Step 6.

4. Style the Todo UI.

Ionic components come with their own styles. You can still change the look with CSS in `todos.page.scss`. For example:

```css
ion-item {
  --border-style: none;
}

ion-input {
  --padding-start: 5px;
  --padding-end: 5px;
}
```

This styling is very basic. Grow it to match your own design.

## Step 8: Run the app

1. Run the app in the browser:

```bash
ionic serve
```

This opens your app in a web browser. Note that SQLite does not work in the browser. Use this step only to check layout and design.

2. Build the app for a device to test SQLite:

```bash
ionic build
npx cap add android
npx cap add ios
npx cap open android
npx cap open ios
```

Follow the prompts to open the project in Android Studio or Xcode. Then run the app on an emulator or a real device.

## Wrapping up

That's it! You just built a Todo app with Ionic, Angular, SQLite, Capacitor and TypeORM. It shows how web tools and native features work well together. You get a fast, cross-platform mobile app.

From here you can add more features. You could group todos into categories, add due dates, or use other native features. You now have a solid base to build on.

*This post was first published on [Medium](https://blog.stackademic.com/integrate-sqlite-capacitor-and-typeorm-functionalities-seamlessly-within-an-ionic-angular-f0ef1f7d09e2).*
