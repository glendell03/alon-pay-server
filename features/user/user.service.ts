import { Injectable } from "@shared/di";
import { User } from "./user.schemas.ts";

@Injectable()
export class UserService {
  private users: User[] = [
    { id: 1, name: "John Doe", email: "john@example.com" },
    { id: 2, name: "Jane Smith", email: "jane@example.com" },
  ];

  getAllUsers(): Promise<User[]> {
    return Promise.resolve(this.users);
  }

  getUserById(id: number): Promise<User | undefined> {
    return Promise.resolve(this.users.find((u) => u.id === id));
  }

  createUser(name: string, email: string): Promise<User> {
    const newUser = {
      id: this.users.length + 1,
      name,
      email,
    };
    this.users.push(newUser);
    return Promise.resolve(newUser);
  }
}
