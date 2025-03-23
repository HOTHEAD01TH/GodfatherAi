import { clerkMiddleware } from '@clerk/nextjs/server';
 
// This example protects all routes including api/trpc routes
// Please edit this to allow other routes to be public as needed.
// See https://clerk.com/docs/references/nextjs/auth-middleware for more information about configuring your middleware
export default clerkMiddleware({
  // Routes that can be accessed while signed out
  publicRoutes: ['/']
});
 
export const config = {
  // Protects all routes, including api/trpc
  // Skip middleware for static files and favicon
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
};