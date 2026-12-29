import jwt from "jsonwebtoken";

type TokenUser = { _id: unknown; name: string; email: string };

export const createSessionToken = (user: TokenUser) => jwt.sign(
  { user_id: user._id, username: user.name, name: user.name, email: user.email },
  process.env.JWT_SECRET as string,
);
