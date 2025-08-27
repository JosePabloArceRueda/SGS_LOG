```markdown
# Detailed Implementation Plan for the CO₂ Emissions Route Management Prototype

## Overview
This prototype is a Next.js application built with TypeScript and Tailwind CSS. It provides:
- User registration and mock authentication.
- A dashboard for entering route data (origen, destino, tipo de transporte, distancia, consumo, combustible, carga transportada).
- Automated calculation of CO₂ emissions (total emissions and emissions per ton-km) based on standard emission factors.
- A modern, intuitive UI designed for non-technical users with clear typography, spacing, and layout.

## Files to be Created/Modified
- **New Files:**
  - `src/hooks/useAuth.ts`
  - `src/context/AuthContext.tsx` (optional but recommended for global auth state)
  - `src/app/login/page.tsx`
  - `src/app/register/page.tsx`
  - `src/app/dashboard/page.tsx`
  - `src/components/RouteForm.tsx`
  - `src/components/RoutesList.tsx`
- **Modified Files:**
  - `src/lib/utils.ts` (add CO₂ calculation functions)
  - `src/app/layout.tsx` (update header/navigation)

## Step-by-Step Outline

1. **Authentication Setup**
   - **File: `src/hooks/useAuth.ts`**
     - Create a custom hook that manages authentication state using `useState`.
     - Provide functions: `login(email, password)`, `register(email, password)`, and `logout()`.
     - Include error handling for empty or invalid fields.
   - **File: `src/context/AuthContext.tsx` (Optional)**
     - Create a React context to expose the authentication state and actions.
     - Wrap the application with this provider in the main layout.
  
2. **User Registration and Login Pages**
   - **File: `src/app/login/page.tsx`**
     - Build a login form with input fields for email and password.
     - Use the `useAuth` hook for logging in.
     - Upon successful login, redirect to the dashboard.
     - Style the form with Tailwind CSS ensuring modern typography and spacing.
   - **File: `src/app/register/page.tsx`**
     - Create a registration form similar to the login page.
     - Validate inputs and simulate user registration.
     - Optionally, auto-login the user after successful registration.
  
3. **Dashboard for Route Management**
   - **File: `src/app/dashboard/page.tsx`**
     - Check if the user is authenticated; if not, redirect to login.
     - Import and render the `RouteForm` and `RoutesList` components.
     - Manage a state array (e.g., using `useState`) to store submitted routes and their computed emissions.
     - Provide a header with navigation links (Dashboard, Logout) using plain text links and modern layout styles.
  
4. **Route Input Form Component**
   - **File: `src/components/RouteForm.tsx`**
     - Build a form with the following fields:
       - **Origen** and **Destino** (text inputs)
       - **Tipo de Transporte** (select input with options: "Vehículo de combustión", "Vehículo eléctrico")
       - **Distancia (km)** (number input)
       - **Consumo** (number input; dynamic label: "Consumo (L)" for combustión and "Consumo (kWh)" for eléctrico)
       - **Tipo de Combustible** (if "Vehículo de combustión" is selected; options: "Gasolina", "Diesel")
       - **Carga transportada (ton)** (number input)
     - Validate all inputs and display inline error messages if necessary.
     - On form submission, call a callback (e.g., `onRouteAdd`) provided via props to pass the route data.
     - Use modern, minimal styling with ample padding and margins.
  
5. **Routes List Component**
   - **File: `src/components/RoutesList.tsx`**
     - Accept an array of route objects as props.
     - Display each route’s details in a card or table layout with:
       - Origen, Destino, Tipo de Transporte, Distancia, Consumo, Combustible (if applicable)
       - Calculated **Total Emissions** and **Emissions per ton-km**
     - Provide a clear message if there are no routes available.
     - Ensure the design is responsive and clean, using modern typography and spacing.
  
6. **CO₂ Emissions Calculation Utility**
   - **File: `src/lib/utils.ts`**
     - Add a function `calculateEmissions` that accepts:
       - `transportType` ("combustion" or "electric")
       - `consumption` (number)
       - `fuelType` (for combustion: "Gasolina" → factor 2.31, "Diesel" → factor 2.68)
       - `distance` (number)
       - `load` (ton)
     - For "combustion": Compute `totalEmissions = consumption * factor`.
     - For "electric": Compute `totalEmissions = consumption * 0.5`.
     - Compute `emissionPerTonKm = totalEmissions / (load * distance)`, ensuring division by zero is handled.
     - Return an object: `{ totalEmissions, emissionPerTonKm }` and include try-catch error handling.
  
7. **Navigation and Global Layout**
   - **File: `src/app/layout.tsx`**
     - Update or create a global header that dynamically displays navigation links:
       - If logged in: links to "Dashboard" and a "Logout" action.
       - If not logged in: links to "Login" and "Register".
     - Use semantic HTML and Tailwind CSS classes for typography and spacing.
  
8. **Testing and Error Handling**
   - Validate that all form fields enforce proper input (non-empty, numeric when required).
   - Confirm that calculation errors (e.g., missing values or zero load/distance) trigger appropriate error messages.
   - Manually test the authentication flow and route submission using Next.js’s development server.
   - Use `try-catch` in utility functions and proper conditional checks to prevent runtime errors.

## Summary
- A mock authentication system is implemented via a custom hook (`useAuth.ts`) and an optional context provider.
- Separate login and registration pages ensure user entry, while the dashboard page (with `RouteForm` and `RoutesList`) manages route data.
- The CO₂ emissions are calculated in `utils.ts` using standard factors for combustion and electric vehicles.
- Modern, minimal, and responsive UI components are styled using Tailwind CSS, with clear error handling and validation.
- Navigation is integrated in the global layout to facilitate easy access to authentication and dashboard views.
- The solution is self-contained, requiring no external image services or icon libraries.
