// Extiende la interfaz Request de Express para incluir el campo `user`
// que el middleware de autenticación añade tras verificar el JWT.
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
      }
    }
  }
}

export {}
