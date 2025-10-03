
# Frontend application built with Angular

## Project Structure

```
public/
src/
├── app/
│   ├── components/
│   └── utils/
├── environments/
└── styles.scss
```

### public
- Static files that are served as-is without bundling.

---

### components
- Contains Angular components and associated services.
- Like components may be placed into the same subfolder.

---

### utils
- Contains utility files used throughout the application.

#### authinterceptor.ts
- Intercepts every http request and adds the Authorization header with the access token from local storage if one exists.

#### zodvalidator.ts
- Uses schemas defined with zod in shared library to validate forms.

---

### environments
- Contains data pertaining to specific application environments.

---

### styles.scss
- Contains global styles.

---

## Commands (using npm run)
- **build** - Uses ng build to build the project into the 'dist' folder.
- **start** - Uses ng serve to run the application.
- **lint** - Lints the application.
- **prettier** - Styles the application.

## Other commands
- **ng generate component <component-name>** - Generates an Angular component.
- **ng generate --help** - Help.
