import type { NextFunction, Request, Response } from 'express';

export type Role = 'buyer' | 'approver';

export interface Actor {
  id: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      actor?: Actor;
    }
  }
}

export function requireActor(req: Request, res: Response, next: NextFunction) {
  const actorId = req.header('x-actor-id');
  const role = req.header('x-actor-role') as Role | undefined;

  if (!actorId || !role || (role !== 'buyer' && role !== 'approver')) {
    res.status(401).json({ code: 'UNAUTHORIZED', message: 'Missing actor headers' });
    return;
  }

  req.actor = { id: actorId, role };
  next();
}

export function requireRole(...allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.actor || !allowed.includes(req.actor.role)) {
      res.status(403).json({ code: 'FORBIDDEN', message: 'Role not allowed' });
      return;
    }
    next();
  };
}
