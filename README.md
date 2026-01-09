
# Frontend built with Angular

## Project Structure

```
public/
src/
├── app/
│   ├── components/
│   ├── models/
│   ├── utils/
│   ├── app.component.html
│   ├── app.component.scss
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── environments/
└── styles.scss
```

### public
- Static files that are served as-is without bundling.

---

### components
- Contains Angular components and associated services.

---

### models
- Contains global models used throughout the application.
- **Currently only contains the TState type which is used for state management.**

---

### utils
- Contains utility files used throughout the application.

#### authguard.ts
- Routes the user to the login page if they are attempting to access a route that requires authorization.

#### authinterceptor.ts
- Intercepts every http request and adds the Authorization header with the access token from local storage if one exists.
- Calls the refresh endpoint if the access token is expired to attempt to generate a new pair of tokens.
- **Excludes the refresh, login, and register endpoints.**

#### fontsizerules.ts
- A collection of font size pixel scale adjustments for smaller viewports used on the phrase tiles.

#### returnerrorstate.ts
- Returns an error state using the TState model.

#### zodvalidator.ts
- Uses schemas defined with zod in shared library to validate forms.

---

### app setup files
- Files used for the foundation and configuration of the application.

#### app.component.html/app.component.scss/app.component.ts
- Parent component of the application.

#### app.config.ts
- Configures the application with necessary functionality.

#### app.routes.ts
- Sets up routes for the application.

---

### environments
- Contains data pertaining to specific application environments.

---

### styles.scss
- Contains global styles.
- Classes defined here must start with the **global** prefix.

---

## Commands (using npm run)
- **build** - Uses ng build to build the project into the 'dist' folder.
- **start** - Uses npx serve to run the application in production.
- **start:dev** - Uses ng serve to run the application in production.
- **lint** - Lints the application.
- **prettier** - Styles the application.

## Other commands
- **ng generate component <component-name>** - Generates an Angular component.
- **ng generate --help** - Help.
