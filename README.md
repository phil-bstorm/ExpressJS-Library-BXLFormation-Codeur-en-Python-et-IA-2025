## Initialisation du projet NPM

```bash
npm init -y
```

## Installation des dépendances (nécessaire pour faire fonctionner le projet)

```bash
npm i express dotenv pg pg-hstore sequelize
```

- express: framework web pour Node.js
- dotenv: pour gérer les variables d'environnement
- pg et pg-hstore: pour interagir avec une base de données PostgreSQL
- sequelize: ORM (Object-Relational Mapping) pour interagir avec la base de données

## Installation des dépendances de développement (nécessaire pour le développement du projet)

```bash
npm i -D nodemon sequelize-auto
```

- nodemon: outil qui redémarre automatiquement le serveur lors de modifications du code
- sequelize-auto: outil pour générer des modèles Sequelize à partir d'une base de données exist

## Commande pour lancer le serveur en mode développement (avec nodemon)

Mise à jour du fichier `package.json` pour ajouter le script suivant dans la section "scripts":

```bash
    "start": "nodemon index",
```

## Variables d'environnement

Création du fichier `.env` à la racine du projet avec le contenu suivant (à adapter selon votre configuration):

```
PORT=3000

DB_NAME=library
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
```

## Mise en place de Sequelize

1. Dans un dossier `config`, créer un fichier `database.js` avec le contenu suivant:

```javascript
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "postgres",
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: +process.env.DB_PORT,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

module.exports = sequelize;
```

2. Générer les modèles Sequelize à partir de la base de données existante:
   _avec sequelize-auto_

```bash
npx sequelize-auto -h localhost -d library -u postgres -x postgres -p 5432  --dialect postgres -o ./models
```

3. Créer un fichier `index.js` dans le dossier `models` pour centraliser l'export des modèles:

```javascript
const sequelize = require("../config/database");
const initModels = require("./init-models");

const models = initModels(sequelize);

module.exports = {
  sequelize,
  models,
};
```

## Mise en place du serveur Express

1. Créer un fichier `index.js` à la racine du projet avec le contenu suivant:

```javascript
require("dotenv").config();
const express = require("express");
const { sequelize } = require("./models");

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());
// Middleware to parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// TODO : Define your routes here

// TODO : Add error handling middleware here

const bootstrap = async () => {
  await sequelize.authenticate();
  console.log("Database connected");

  //   await sequelize.sync({ alter: true }); // Uncomment to sync models with DB (DONT USE IN PRODUCTION)

  app.listen(process.env.PORT, () => {
    console.log(`Server started on http://localhost:${process.env.PORT}`);
  });
};

bootstrap();
```

- `require("dotenv").config();` : charge les variables d'environnement depuis le fichier `.env`
- `express.json()` : middleware pour parser les corps de requêtes en JSON
- `express.urlencoded({ extended: true })` : middleware pour parser les corps de requêtes en URL-encoded
- `sequelize.authenticate()` : teste la connexion à la base de données
- `sequelize.sync({ alter: true })` : synchronise les modèles avec la base de données (à utiliser avec précaution en production)
- `app.listen(...)` : démarre le serveur sur le port spécifié dans les variables d'environnement

2. Lancer le serveur en mode développement:

```bash
npm run start
```

Le serveur devrait maintenant être opérationnel et connecté à la base de données PostgreSQL. Vous pouvez commencer à définir vos routes et ajouter la logique métier nécessaire pour votre application.

## Repository (accès à la base de données)

Créer un dossier `repositories` avec un fichier `author.repository.js` (exemple pour une table "Author"):

### Fonction `findAll` pour récupérer tous les auteurs (sans filtre):

```javascript
const {
  models: { author },
} = require("../models");

const findAll = () => {
  return author.findAll();
};
```

- `const { models: { author } } = require("../models")` : importe le modèle `author` depuis les modèles Sequelize
- `author.findAll()` : méthode Sequelize pour récupérer tous les enregistrements de la table `author` et renvoie une promesse (gérer par le)

### Fonction `findAllFiltered` pour récupérer les auteurs avec des filtres:

```javascript
const findAllFiltered = (filter) => {
  const where = {};

  if (filter.firstname) {
    where.firstname = filter.firstname;
  }

  if (filter.lastname) {
    where.lastname = filter.lastname;
  }

  if (maxBirthdate || minBirthdate) {
    where.birthdate = {};

    if (filter.maxBirthdate) {
      where.birthdate[Op.lte] = filter.maxBirthdate;
    }

    if (filter.minBirthdate) {
      where.birthdate[Op.gte] = filter.minBirthdate;
    }
  }

  return author.findAll(where);
};
```

### Fonction `findById` pour récupérer un auteur par son ID:

```javascript
const findById = (id) => {
  return author.findByPk(id);
};
```

- `author.findByPk(id)` : méthode Sequelize pour récupérer un enregistrement par sa clé primaire (ID)

### Fonction `create` pour ajouter un nouvel auteur:

```javascript
const create = (newAuthor) => {
  return author.create(newAuthor);
};
```

- `author.create(newAuthor)` : méthode Sequelize pour créer un nouvel enregistrement dans la table `author` avec les données fournies dans `newAuthor`

### Fonction `update` pour modifier un auteur existant:

```javascript
const update = (entity, updatedAuthor) => {
  entity.firstname = updatedAuthor.firstname || entity.firstname;
  entity.lastname = updatedAuthor.lastname || entity.lastname;

  if (updatedAuthor.birthdate !== undefined) {
    entity.birthdate = updatedAuthor.birthdate;
  }

  return entity.save();
};
```

- `entity.save()` : méthode Sequelize pour sauvegarder les modifications apportées à l'entité dans la base de données
- `entity.lastname = updatedAuthor.lastname || entity.lastname`: met à jour le champ `lastname` de l'entité uniquement si une nouvelle valeur est fournie dans `updatedAuthor`, sinon conserve la valeur existante
- `if (updatedAuthor.birthdate !== undefined) { ... }` : vérifie si une nouvelle valeur pour `birthdate` est fournie avant de la mettre à jour, permettant ainsi de gérer les valeurs nulles

### Fonction `remove` pour supprimer un auteur:

```javascript
const remove = (entity) => {
  return entity.destroy();
};
```

- `entity.destroy()` : méthode Sequelize pour supprimer l'entité de la base de données

### Exporter les fonctions du repository:

```javascript
module.exports = {
  findAll,
  findAllFiltered,
  findById,
  create,
  update,
  remove,
};
```

- `module.exports = { ... }` : exporte les fonctions définies dans le repository pour qu'elles puissent être utilisées dans d'autres parties de l'application (comme les services)

## Service (logique métier)

Le service fait le lien entre le repository (accès aux données) et le contrôleur (gestion des requêtes/réponses HTTP). Il contient la logique métier de l'application.

### serviceCallResult

Le serviceCallResult sert à standardiser les réponses des services. Il permet de structurer les réponses avec un code de statut, des données et un message. (`{ok, status, data, error}`)

#### Enumération des statuts possibles

Dans un dossier `utils`, créer un fichier `serviceStatus.enum.js` avec le contenu suivant:

```javascript
module.exports = {
  CREATED: "Created",
  NOTFOUND: "NotFound",
  OK: "OK",
  BADREQUEST: "BadRequest",
  NOCONTENT: "NoContent",
};
```

#### serviceCallResult.response.js

Dans un dossier `responses`, créer un fichier `serviceCallResult.response.js` avec le contenu suivant:

```javascript
const ServiceStatus = require("../utils/serviceStatus.enum");

//object model: {ok, status, data, error}
const notFound = (error) => {
  return { ok: false, status: ServiceStatus.NOTFOUND, error };
};

const ok = (data) => {
  return { ok: true, status: ServiceStatus.OK, data };
};

const noContent = () => {
  return { ok: true, status: ServiceStatus.NOCONTENT };
};

const created = (data) => {
  return { ok: true, status: ServiceStatus.CREATED, data };
};

const badRequest = (error) => {
  return { ok: false, status: ServiceStatus.BADREQUEST, error };
};

module.exports = {
  notFound,
  ok,
  noContent,
  created,
  badRequest,
};
```

### Author service

Dans un dossier `services`, créer un fichier `author.services.js` avec le contenu suivant:

#### Fonction `findAll` pour récupérer tous les auteurs (sans filtre):

```javascript
const serviceCallResult = require("../responses/serviceCallResult.response");
const authorRepository = require("../repositories/author.repository");

const findAll = async (filters) => {
  if (JSON.stringify(filters) === "{}") {
    const authors = await authorRepository.findAll();
    return serviceCallResult.ok(authors);
  }

  const authors = await authorRepository.findAllFiltered(filters);
  return serviceCallResult.ok(authors);
};
```

- `JSON.stringify(filters) === "{}"` : vérifie si l'objet `filters` est vide
- `authorRepository.findAll()` : appelle la fonction du repository pour récupérer tous les auteurs
- `authorRepository.findAllFiltered(filters)` : appelle la fonction du repository pour récupérer les auteurs avec des filtres
- `serviceCallResult.ok(authors)` : retourne une réponse standardisée

#### Fonction `findById` pour récupérer un auteur par son ID:

```javascript
const findById = async (id) => {
  const author = await authorRepository.findById(id);
  if (!author) {
    return serviceCallResult.notFound(`Author with id ${id} not found`);
  }
  return serviceCallResult.ok(author);
};
```

- `authorRepository.findById(id)` : appelle la fonction du repository pour récupérer un auteur par son ID
- `if (!author) { ... }` : vérifie si l'auteur existe, sinon retourne une réponse "Not Found"
- `serviceCallResult.ok(author)` : retourne une réponse standardisée avec l'auteur trouvé

#### Fonction `create` pour ajouter un nouvel auteur:

```javascript
const create = async (props) => {
  const { firstname, lastname, birthdate } = props;

  if (firstname && lastname) {
    await authorRepository.create(props);
    return serviceCallResult.created();
  }

  const errorDetails = [];
  if (!firstname) errorDetails.push("firstname is required");
  if (!lastname) errorDetails.push("lastname is required");

  return serviceCallResult.badRequest(errorDetails.join(", "));
};
```

- `const { firstname, lastname, birthdate } = props;` : destructure les propriétés de l'objet `props`
- `if (firstname && lastname) { ... }` : vérifie que les champs obligatoires sont présents avant de créer un nouvel auteur
- `serviceCallResult.created()` : retourne une réponse standardisée pour une création réussie
- `serviceCallResult.badRequest(...)` : retourne une réponse standardisée pour une mauvaise requête avec les détails des erreurs

#### Fonction `update` pour modifier un auteur existant:

```javascript
const update = async (id, props) => {
  const author = await authorRepository.findById(id);
  if (!author) {
    return serviceCallResult.notFound(`Author with id ${id} not found`);
  }

  const { firstname, lastname, birthdate } = props;

  if (firstname || lastname || birthdate !== undefined) {
    await authorRepository.update(author, props);
    return serviceCallResult.noContent();
  }

  return serviceCallResult.badRequest(
    "At least one of the following fields must be provided: firstname, lastname, birthdate"
  );
};
```

- `authorRepository.findById(id)` : appelle la fonction du repository pour récupérer un auteur par son ID
- `if (!author) { ... }` : vérifie si l'auteur existe, sinon retourne une réponse "Not Found"
- `if (firstname || lastname || birthdate !== undefined) { ... }` : vérifie qu'au moins un champ est fourni pour la mise à jour
- `serviceCallResult.noContent()` : retourne une réponse standardisée pour une mise à jour réussie sans contenu
- `serviceCallResult.badRequest(...)` : retourne une réponse standardisée pour une mauvaise requête avec un message d'erreur

#### Fonction `remove` pour supprimer un auteur:

```javascript
const remove = async (id) => {
  const author = await authorRepository.findById(id);
  if (!author) {
    return serviceCallResult.notFound(`Author with id ${id} not found`);
  }

  await authorRepository.remove(author);
  return serviceCallResult.noContent();
};
```

- `authorRepository.findById(id)` : appelle la fonction du repository pour récupérer un auteur par son ID
- `if (!author) { ... }` : vérifie si l'auteur existe, sinon retourne une réponse "Not Found"
- `authorRepository.remove(author)` : appelle la fonction du repository pour supprimer l'auteur
- `serviceCallResult.noContent()` : retourne une réponse standardisée pour une suppression réussie sans contenu

#### Exporter les fonctions du service:

```javascript
module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
```

- `module.exports = { ... }` : exporte les fonctions définies dans le service pour qu'elles puissent être utilisées dans les contrôleurs

### Contrôleur (gestion des requêtes/réponses HTTP)

Le contrôleur gère les requêtes HTTP entrantes, appelle les services appropriés et renvoie les réponses HTTP.

#### apiCallResult

Le apiCallResult sert à standardiser les réponses des contrôleurs. Il permet de structurer les réponses HTTP avec un code de statut, des données ou un message d'erreur (`{data, error}`).

#### Enumération des codes de statut HTTP

Dans un dossier `utils`, créer un fichier `statusToHttpCode.utils.js` avec le contenu suivant:

Le fichier `statusToHttpCode.utils.js` récupère les statuts définis dans `serviceStatus.enum.js` et les mappe aux codes de statut HTTP correspondants. Cela permet de standardiser les réponses HTTP en fonction des statuts retournés par les services.

```javascript
const serviceStatus = require("./serviceStatus.enum");

module.exports = (status) => {
  switch (status) {
    case serviceStatus.OK:
      return 200;
    case serviceStatus.CREATED:
      return 201;
    case serviceStatus.NOCONTENT:
      return 204;
    case serviceStatus.BADREQUEST:
      return 400;
    case serviceStatus.NOTFOUND:
      return 404;
    default:
      return 500;
  }
};
```

#### apiCallResult.response.js

Dans un dossier `responses`, créer un fichier `apiCallResult.response.js` avec le contenu suivant:

```javascript
const statusToHttp = require("../utils/statusToHttpCode.utils");

//Result => {ok, status, data?, error?}
module.exports = (res, result) => {
  const httpCode = statusToHttp(result.status);
  switch (httpCode) {
    case 201:
    case 204:
      return res.status(httpCode).end();
    default:
      return res
        .status(httpCode)
        .json({ data: result.data, error: result.error });
  }
};
```

- `statusToHttp(result.status)` : convertit le statut du service en code HTTP
- `res.status(httpCode).end()` : envoie une réponse HTTP avec le code de statut et termine la réponse (pour les codes 201 et 204)
- `res.status(httpCode).json({ data: result.data, error: result.error })` : envoie une réponse HTTP avec le code de statut et un corps JSON contenant les données ou l'erreurs

#### Author controller

Dans un dossier `controllers`, créer un fichier `author.controller.js`. Ce fichier gère les requêtes HTTP liées aux auteurs en utilisant les services définis précédemment.

```javascript
const authorService = require("../services/author.services");
const apiCallResult = require("../responses/apiCallResult.response");

const findAll = async (req, res) => {
  const result = await authorService.findAll(req.query);
  return apiCallResult(res, result);
};

const findById = async (req, res) => {
  const result = await authorService.findById(req.params.id);
  return apiCallResult(res, result);
};

const create = async (req, res) => {
  const result = await authorService.create(req.body);
  return apiCallResult(res, result);
};

const update = async (req, res) => {
  const result = await authorService.update(req.params.id, req.body);
  return apiCallResult(res, result);
};

const remove = async (req, res) => {
  const result = await authorService.remove(req.params.id);
  return apiCallResult(res, result);
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
```

- `req.query` : récupère les paramètres de requête pour les filtres
- `req.params.id` : récupère l'ID de l'auteur depuis les paramètres de l'URL
- `req.body` : récupère les données envoyées dans le corps de la requête (pour les créations et mises à jour)
- `apiCallResult(res, result)` : utilise la fonction pour standardiser et envoyer la réponse HTTP

## Définition des routes

### Author routes

Dans un dossier `routes`, créer un fichier `author.routes.js` avec le contenu suivant:

```javascript
const { Router } = require("express");
const authorController = require("../controllers/author.controller");

const router = Router();

router.param("id", (req, res, next, value) => {
  if (!/^[0-9]+$/.test(value))
    return res.status(400).json({ error: "param id must be numeric" });
  next();
});

router.get("/", authorController.findAll);
router.get("/:id", authorController.findById);
router.post("/", authorController.create);
router.put("/:id", authorController.update);
router.delete("/:id", authorController.remove);

module.exports = router;
```

- `const { Router } = require("express");` : importe le routeur d'Express pour définir des routes modulaires
- `const router = Router();` : crée une nouvelle instance de routeur
- `router.param("id", ...)` : middleware pour valider que le paramètre `id` est numérique
- `router.get("/", authorController.findAll);` : définit une route GET pour récupérer tous les auteurs
- `router.get("/:id", authorController.findById);` : définit une route GET pour récupérer un auteur par son ID
- `router.post("/", authorController.create);` : définit une route POST pour créer un nouvel auteur
- `router.put("/:id", authorController.update);` : définit une route PUT pour mettre à jour un auteur existant
- `router.delete("/:id", authorController.remove);` : définit une route DELETE pour supprimer un auteur
- `module.exports = router;` : exporte le routeur pour qu'il puisse être utilisé dans le router principale (que l'on va créer juste après)

### Router principale

Dans un dossier `routes`, créer un fichier `index.js` avec le contenu suivant:

```javascript
const router = require("express").Router();

const authorRoutes = require("./author.routes");

router.use("/authors", authorRoutes);

module.exports = router;
```

- `const router = require("express").Router();` : crée une nouvelle instance de routeur
- `const authorRoutes = require("./author.routes");` : importe les routes définies pour les auteurs
- `router.use("/authors", authorRoutes);` : monte les routes des auteurs sous le chemin `/authors`
- `module.exports = router;` : exporte le routeur pour qu'il puisse être utilisé dans le fichier principal `index.js` (qui se trouve à la racine du projet) du serveur Express.

### Mise à jour du fichier `index.js` à la racine du projet pour utiliser le router principal:

Après l'import des models, importer le router principal et l'utiliser comme middleware:

```javascript
require("dotenv").config();
const express = require("express");
const { sequelize } = require("./models");

const routes = require("./routes"); // (new) 1. Import du router principal

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());
// Middleware to parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

//  Define your routes here
app.use("/api", routes); // (new) 2. Utilisation du router principal sous le chemin /api

// TODO : Add error handling middleware here

const bootstrap = async () => {
  // ... Code du bootstrap ...
};

bootstrap();
```

### Test des routes

_Bien que notre gestion d'erreur n'est pas encore mise en place, on peut déjà tester les différentes routes avec un outil tel que Postman_

## Middleware (gestion des erreurs)

### Création des middlewares

Dans un dossier `middlewares`, créer un fichier `errorHandler.js`.

#### Not found handler

"not found handler" gère les requêtes vers des routes non définies et renvoie une réponse 404.

Dans le fichier `errorHandler.js`, ajouter le contenu suivant:

```javascript
const notFoundHandler = (req, res) => {
  res.status(404).json({ error: "Page not found" });
};

module.exports = { notFoundHandler };
```

#### Error handler

"error handler" gère les erreurs qui surviennent dans l'application et renvoie une réponse 500 avec un message d'erreur.

Dans le fichier `errorHandler.js`, mettre à jour avec le contenu suivant:

```javascript
const notFoundHandler = (req, res) => {
  res.status(404).json({ error: "Page not found" });
};

const errorHandler = (err, req, res, next) => {
  console.log(err);
  res
    .status(err.status || 500)
    .json({ error: err.message || "An unhandled error occurs" });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
```

### Utilisation des middlewares dans le fichier `index.js` à la racine du projet

Après la définition des routes, importer et utiliser les middlewares:

```javascript
require("dotenv").config();
const express = require("express");
const { sequelize } = require("./models");

const routes = require("./routes");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler"); // (new) 1. Import des middlewares

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());
// Middleware to parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

//  Define your routes here
app.use("/api", routes);

// error handling middleware here
app.use(notFoundHandler); // (new) 2. Utilisation du middleware pour les routes non trouvées
app.use(errorHandler); // (new) 3. Utilisation du middleware pour la gestion des erreurs

const bootstrap = async () => {
  // ... Code du bootstrap ...
};

bootstrap();
```

## Livre avec auteur (relation entre tables)

La génération des fichiers de modèles avec `sequelize-auto` a créé les relations entre les tables dans le fichier `init-models.js`. Nous allons maintenant créer un repository, un service et un contrôleur pour la table "Book" qui inclut les informations de l'auteur.

### Book repository

Créer un fichier `book.repository.js` dans le dossier `repositories` avec le contenu suivant:

```javascript
const {
  models: { book, author },
} = require("../models");

const findAll = () => {
  return book.findAll({ include: [{ model: author, as: "author" }] });
};

const findAllFiltered = (filter) => {
  const where = {};

  const authorInclude = {
    model: author,
    as: "author",
    where: {},
  };

  // filter on book fields
  if (filter.title) {
    where.title = filter.title;
  }
  if (filter.maxReleaseYear || filter.minReleaseYear) {
    where.release_year = {};
    if (filter.maxReleaseYear) {
      where.release_year[Op.lte] = filter.maxReleaseYear;
    }
    if (filter.minReleaseYear) {
      where.release_year[Op.gte] = filter.minReleaseYear;
    }
  }

  if (filter.authorId) {
    where.author_id = filter.authorId;
  }

  // filter on author fields
  if (filter.authorFirstname) {
    // filter on author's firstname
    authorInclude.where.firstname = filter.authorFirstname;
  }
  if (filter.authorLastname) {
    // filter on author's lastname
    authorInclude.where.lastname = filter.authorLastname;
  }

  if (filter.maxAuthorBirthdate || filter.minAuthorBirthdate) {
    // filter on author's birthdate
    authorInclude.where.birthdate = {};
    if (filter.maxAuthorBirthdate) {
      authorInclude.where.birthdate[Op.lte] = filter.maxAuthorBirthdate;
    }
    if (filter.minAuthorBirthdate) {
      authorInclude.where.birthdate[Op.gte] = filter.minAuthorBirthdate;
    }
  }

  return book.findAll({ where, include: [authorInclude] });
};

const findById = (id) => {
  return book.findByPk(id, { include: [{ model: author, as: "author" }] });
};

const create = (newBook) => {
  return book.create(newBook);
};

const update = (entity, updatedBook) => {
  entity.title = updatedBook.title || entity.title;
  entity.description = updatedBook.description || entity.description;

  if (updatedBook.release_year !== undefined) {
    entity.release_year = updatedBook.release_year;
  }

  if (updatedBook.author_id !== undefined) {
    entity.author_id = updatedBook.author_id;
  }

  return entity.save();
};

const remove = (entity) => {
  return entity.destroy();
};

module.exports = {
  findAll,
  findAllFiltered,
  findById,
  create,
  update,
  remove,
};
```

### Book service

Créer un fichier `book.services.js` dans le dossier `services` avec le contenu suivant:

```javascript
const serviceCallResult = require("../responses/serviceCallResult.response");
const bookRepository = require("../repositories/book.repository");
const authorService = require("./author.services");

const findAll = async (filters) => {
  if (JSON.stringify(filters) === "{}") {
    const books = await bookRepository.findAll();
    return serviceCallResult.ok(books);
  }

  const books = await bookRepository.findAllFiltered(filters);
  return serviceCallResult.ok(books);
};

const findById = async (id) => {
  const book = await bookRepository.findById(id);
  if (!book) {
    return serviceCallResult.notFound(`Book with id ${id} not found`);
  }
  return serviceCallResult.ok(book);
};

const create = async (props) => {
  const { title, release_year, author_id } = props;

  if (title && release_year && author_id) {
    const authorServiceResult = await authorService.findById(author_id);

    if (authorServiceResult.ok) {
      await bookRepository.create(props);
      return serviceCallResult.created();
    } else {
      return authorServiceResult;
    }
  }

  const errorDetails = [];
  if (!title) errorDetails.push("title is required");
  if (!release_year) errorDetails.push("release_year is required");
  if (!author_id) errorDetails.push("author_id is required");

  return serviceCallResult.badRequest(errorDetails.join(", "));
};

const update = async (id, props) => {
  const book = await bookRepository.findById(id);
  if (!book) {
    return serviceCallResult.notFound(`Book with id ${id} not found`);
  }

  const { title, release_year, author_id } = props;

  if (title || release_year || author_id) {
    if (author_id) {
      const authorServiceResult = await authorService.findById(author_id);
      if (!authorServiceResult.ok) {
        return authorServiceResult;
      }
    }

    await bookRepository.update(book, props);
    return serviceCallResult.noContent();
  }

  return serviceCallResult.badRequest(
    "At least one of the following fields must be provided: title, release_year, author_id"
  );
};

const remove = async (id) => {
  const book = await bookRepository.findById(id);
  if (!book) {
    return serviceCallResult.notFound(`Book with id ${id} not found`);
  }
  await bookRepository.remove(book);
  return serviceCallResult.noContent();
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
```

### Book controller

Créer un fichier `book.controller.js` dans le dossier `controllers` avec le contenu suivant:

```javascript
const apiCallResult = require("../responses/apiCallResult.response");
const bookService = require("../services/book.services");

const findAll = async (req, res) => {
  const result = await bookService.findAll(req.query);
  return apiCallResult(res, result);
};

const findById = async (req, res) => {
  const result = await bookService.findById(req.params.id);
  return apiCallResult(res, result);
};

const create = async (req, res) => {
  const result = await bookService.create(req.body);
  return apiCallResult(res, result);
};

const update = async (req, res) => {
  const result = await bookService.update(req.params.id, req.body);
  return apiCallResult(res, result);
};

const remove = async (req, res) => {
  const result = await bookService.remove(req.params.id);
  return apiCallResult(res, result);
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
```

### Book routes

Créer un fichier `book.routes.js` dans le dossier `routes` avec le contenu suivant:

```javascript
const { Router } = require("express");
const bookController = require("../controllers/book.controller");

const router = Router();

router.param("id", (req, res, next, value) => {
  if (!/^[0-9]+$/.test(value))
    return res.status(400).json({ error: "param id must be numeric" });
  next();
});

router.get("/", bookController.findAll);
router.get("/:id", bookController.findById);
router.post("/", bookController.create);
router.put("/:id", bookController.update);
router.delete("/:id", bookController.remove);

module.exports = router;
```

### Mise à jour du router principal pour inclure les routes des livres

Mettre à jour le fichier `index.js` dans le dossier `routes` avec le contenu suivant:

```javascript
const router = require("express").Router();

const authorRoutes = require("./author.routes");
const bookRoutes = require("./book.routes"); // (new)

router.use("/authors", authorRoutes);
router.use("/books", bookRoutes); // (new)

module.exports = router;
```
