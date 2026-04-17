# Plan: Finaliser la transition hexagonale

## Contexte
Le projet est en cours de migration vers une architecture hexagonale. Le controller et le repository ont deja ete deplaces dans `infrastructure/adapters/`. Il reste des violations de la regle de dependance et des fichiers mal places.

---

## P1 — Supprimer les imports infrastructure depuis application/domain

C'est la violation la plus critique : le coeur (domain + application) importe depuis infrastructure.

### Etape 1.1 — Deplacer `UserAuth` dans le domaine

**Fichier:** `src/domain/types/index.ts` (actuellement vide)

Ajouter :
```ts
export interface UserAuth {
    id: number;
    role_level: number;
}
```

Puis supprimer `UserAuth` de `src/infrastructure/types.ts`.

Mettre a jour les imports de `UserAuth` partout :
- `src/application/services/UserService.ts` : `import { UserAuth } from '../../domain/types'`
- `src/middlewares/auth.ts` : `import { UserAuth } from '../domain/types'`

### Etape 1.2 — Supprimer l'import mort dans IUserRepository

**Fichier:** `src/application/ports/out/IUserRepository.ts`

La ligne 2 importe `UserGET` et `UserWithPassword` mais ils ne sont pas utilises dans les signatures (tout est `User` ou `User | null`). Supprimer cette ligne :
```diff
- import { UserGET, UserWithPassword } from "../../../infrastructure/types";
```

### Etape 1.3 — Faire retourner `User` par le service (pas `UserGET`)

**Fichier:** `src/application/services/UserService.ts`

Le service retourne `UserGET` dans `registerUser` et `loginUser`. Le service applicatif ne devrait manipuler que des objets du domaine.

Changements :
1. Supprimer `import { UserAuth, UserGET } from '../../infrastructure/types'`
2. Ajouter `import { UserAuth } from '../../domain/types'`
3. `registerUser` : changer le type de retour de `Promise<UserGET>` a `Promise<User | null>` (c'est deja ce que `userRepository.registerUser` retourne)
4. `loginUser` : changer le type de retour de `Promise<{ user: UserGET; token: string }>` a `Promise<{ user: User; token: string }>`. Supprimer le spread `{ passwordHash, ...userWithoutPassword }` — c'est au controller de filtrer les champs

Resultat : `UserService` n'importe plus rien de `infrastructure/`.

### Etape 1.4 — Le controller mappe User -> UserGET

**Fichier:** `src/infrastructure/adapters/in/web/UserController.ts`

Le controller recoit maintenant des `User` du service. C'est sa responsabilite d'adaptateur de transformer en reponse HTTP.

Ajouter une methode privee de mapping :
```ts
private toUserGET(user: User): UserGET {
    return {
        id: user.id!,
        name: user.name,
        email: user.email,
        role_level: user.roleLevel,
        registered_at: user.registeredAt!,
    };
}
```

Adapter chaque handler pour mapper avant d'envoyer la reponse :
- `getUsers` : `res.json(users.map(u => this.toUserGET(u)))`
- `getUsersById` : `res.json(this.toUserGET(user))`
- `registerUser` : `res.status(201).json(this.toUserGET(registered!))`
- `updateUser` : `res.json(this.toUserGET(updated!))`
- `deleteUser` : `res.json({ message: 'Deleted', user: this.toUserGET(deleted!) })`
- `login` : `res.json({ user: this.toUserGET(result.user), token: result.token })`

Il faudra aussi ajouter `import { User } from '../../../../domain/models/User'`.

### Verification P1
```bash
# Verifier qu'aucun fichier dans domain/ ou application/ n'importe depuis infrastructure/
grep -r "infrastructure" src/domain/ src/application/
# Doit retourner 0 resultat
```

---

## P2 — Creer le port IN (IUserService)

### Etape 2.1 — Creer l'interface

**Creer:** `src/application/ports/in/IUserService.ts`

```ts
import { User } from '../../../domain/models/User';

export interface IUserService {
    getUsers(): Promise<User[]>;
    getUsersById(id: number): Promise<User>;
    registerUser(name: string, email: string, role_level: number | undefined, password: string): Promise<User | null>;
    updateUser(id: number, name: string | undefined, email: string | undefined, role_level: number | undefined, password: string | undefined): Promise<User | null>;
    deleteById(id: number): Promise<User | null>;
    loginUser(email: string, password: string): Promise<{ user: User; token: string }>;
}
```

### Etape 2.2 — UserService implemente l'interface

**Fichier:** `src/application/services/UserService.ts`

```diff
+ import { IUserService } from '../ports/in/IUserService';

- export default class UserService {
+ export default class UserService implements IUserService {
```

### Etape 2.3 — Le controller depend de l'interface

**Fichier:** `src/infrastructure/adapters/in/web/UserController.ts`

```diff
- import UserService from '../../../../application/services/UserService';
+ import { IUserService } from '../../../../application/ports/in/IUserService';

  export default class UserController {
-     constructor(private readonly userService: UserService) {}
+     constructor(private readonly userService: IUserService) {}
```

Le wiring dans `routes/users.ts` ne change pas : on passe toujours l'instance concrete `UserService`, mais le controller ne le sait pas.

---

## P3 — Deplacer middlewares, validators et routes dans infrastructure

### Etape 3.1 — Deplacer les fichiers

```
src/middlewares/auth.ts       -> src/infrastructure/adapters/in/web/middlewares/auth.ts
src/middlewares/error.ts      -> src/infrastructure/adapters/in/web/middlewares/error.ts
src/middlewares/validate.ts   -> src/infrastructure/adapters/in/web/middlewares/validate.ts
src/validators/user.validator.ts -> src/infrastructure/adapters/in/web/validators/user.validator.ts
src/routes/users.ts           -> src/infrastructure/adapters/in/web/routes/users.ts
```

### Etape 3.2 — Mettre a jour les imports

**`src/infrastructure/adapters/in/web/routes/users.ts`** — tous les imports deviennent relatifs au nouvel emplacement :
- `../middlewares/auth` pour auth
- `../middlewares/validate` pour validate
- `../validators/user.validator` pour les schemas
- `../../out/persistence/UserRepositoryPostgres` pour le repo
- `../../../../../application/services/UserService` pour le service
- `../UserController` pour le controller
- `../../out/security/BcryptAdapter` et `../../out/security/JwtAdapter`

**`src/app.ts`** — mettre a jour les imports :
```diff
- import usersRouter from './routes/users';
+ import usersRouter from './infrastructure/adapters/in/web/routes/users';
- import { errorHandler } from './middlewares/error';
+ import { errorHandler } from './infrastructure/adapters/in/web/middlewares/error';
```

### Etape 3.3 — Supprimer les dossiers vides

Supprimer `src/middlewares/`, `src/validators/`, `src/routes/` une fois les fichiers deplaces.

### Verification P3
```bash
npm run build
npm test
```

---

## P4 — Integrer verifyToken dans le port ITokenService

### Etape 4.1 — Enrichir le port

**Fichier:** `src/application/ports/out/ITokenService.ts`

```ts
import { UserAuth } from '../../../domain/types';

export interface ITokenService {
    generateToken(payload: UserAuth): string;
    verifyToken(token: string): UserAuth;
}
```

Note : on en profite pour typer le payload en `UserAuth` au lieu de `any`.

### Etape 4.2 — Implementer dans JwtAdapter

**Fichier:** `src/infrastructure/adapters/out/security/JwtAdapter.ts`

```ts
import jwt from 'jsonwebtoken';
import { ITokenService } from '../../../../application/ports/out/ITokenService';
import { UserAuth } from '../../../../domain/types';

export class JwtAdapter implements ITokenService {
    generateToken(payload: UserAuth): string {
        return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '24h' });
    }

    verifyToken(token: string): UserAuth {
        return jwt.verify(token, process.env.JWT_SECRET!) as UserAuth;
    }
}
```

### Etape 4.3 — Refactorer le middleware auth

**Fichier:** `src/infrastructure/adapters/in/web/middlewares/auth.ts`

Le middleware doit recevoir `ITokenService` au lieu d'appeler `jwt` directement. Deux options :

**Option A — Factory function (recommande) :**
```ts
import { Request, Response, NextFunction } from 'express';
import { ITokenService } from '../../../../../application/ports/out/ITokenService';
import { UserAuth } from '../../../../../domain/types';

export interface AuthRequest extends Request {
    user?: UserAuth;
}

export function createVerifyToken(tokenService: ITokenService) {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: 'Access denied. No token provided.' });
        }
        try {
            req.user = tokenService.verifyToken(token);
            next();
        } catch (error) {
            res.status(401).json({ error: 'Invalid or expired token.' });
        }
    };
}

// requireRole reste inchange
```

Le wiring dans les routes devra passer le `JwtAdapter` a `createVerifyToken`.

---

## P5 — Extraire la composition root

### Etape 5.1 — Creer le container

**Creer:** `src/infrastructure/config/container.ts`

```ts
import UserRepositoryPostgres from '../adapters/out/persistence/UserRepositoryPostgres';
import { BcryptAdapter } from '../adapters/out/security/BcryptAdapter';
import { JwtAdapter } from '../adapters/out/security/JwtAdapter';
import UserService from '../../application/services/UserService';
import UserController from '../adapters/in/web/UserController';

// Adapters OUT
const userRepository = new UserRepositoryPostgres();
const passwordHasher = new BcryptAdapter();
const tokenService = new JwtAdapter();

// Application services
const userService = new UserService(userRepository, passwordHasher, tokenService);

// Adapters IN
const userController = new UserController(userService);

export { userController, tokenService };
```

### Etape 5.2 — Simplifier les routes

**Fichier:** `src/infrastructure/adapters/in/web/routes/users.ts`

```ts
import { Router } from 'express';
import { createVerifyToken, requireRole } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { registerSchema, loginSchema, updateSchema } from '../validators/user.validator';
import { userController, tokenService } from '../../../../config/container';

const verifyToken = createVerifyToken(tokenService);
const router = Router();

// Public
router.post('/register', validate(registerSchema), userController.registerUser);
router.post('/login', validate(loginSchema), userController.login);

// Private
router.get('/', verifyToken, requireRole(2), userController.getUsers);
router.get('/:id', verifyToken, requireRole(2), userController.getUsersById);
router.patch('/:id', verifyToken, requireRole(2), validate(updateSchema), userController.updateUser);
router.delete('/:id', verifyToken, requireRole(2), userController.deleteUser);

export default router;
```

---

## Structure finale

```
src/
├── domain/
│   ├── models/User.ts
│   ├── errors/AppError.ts
│   └── types/index.ts                  (UserAuth)
├── application/
│   ├── ports/
│   │   ├── in/IUserService.ts
│   │   └── out/
│   │       ├── IUserRepository.ts
│   │       ├── IPasswordHasher.ts
│   │       └── ITokenService.ts
│   └── services/UserService.ts
├── infrastructure/
│   ├── adapters/
│   │   ├── in/web/
│   │   │   ├── UserController.ts
│   │   │   ├── middlewares/auth.ts, error.ts, validate.ts
│   │   │   ├── validators/user.validator.ts
│   │   │   └── routes/users.ts
│   │   └── out/
│   │       ├── persistence/UserRepositoryPostgres.ts
│   │       └── security/BcryptAdapter.ts, JwtAdapter.ts
│   ├── config/container.ts
│   └── types.ts                        (DTOs HTTP uniquement)
├── db/index.ts
├── app.ts
└── index.ts
```

## Verification finale
```bash
# Aucun import infrastructure dans le coeur
grep -r "infrastructure" src/domain/ src/application/
# Build OK
npm run build
# Tests OK
npm test
```
