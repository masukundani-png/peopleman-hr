// Demo/preview sign-in bypass. Only enabled in local dev or in a build made with VITE_DEMO_MODE=true.
// Never set VITE_DEMO_MODE for a build that connects to real employee data.
export const demoEnabled = import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === 'true'
