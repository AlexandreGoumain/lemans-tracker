export async function GET() {
  if (process.env.NODE_ENV === 'development') {
    // En développement, on peut utiliser un serveur Socket.IO séparé
    return new Response('Socket.IO server should be running separately in development', { status: 200 })
  }
  
  // En production, les WebSockets sont gérés différemment sur Vercel
  return new Response('WebSocket endpoint', { status: 200 })
}