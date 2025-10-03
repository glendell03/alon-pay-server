import { Injectable } from "@shared/di";
import {
  Controller,
  Get,
  type InferApiContext,
  OpenAPI,
  Post,
} from "@shared/decorators";
import { UserService } from "@features/user/user.service";
import { LoggerService } from "@shared/services";
import { notFoundResponse, successResponse } from "@shared/utils";
import {
  CreateUserSchema,
  UserParamsSchema,
  UserSchema,
  UsersListDataSchema,
} from "@features/user/user.schemas";

@Injectable()
@Controller("/users")
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly logger: LoggerService,
  ) {}

  @Get()
  @OpenAPI({
    summary: "Get all users",
    description: "Retrieves a list of all users in the system",
    tags: ["Users"],
    responseSchema: UsersListDataSchema,
  })
  async getUsers(
    c: InferApiContext<{ responseSchema: typeof UsersListDataSchema }>,
  ) {
    this.logger.log("Fetching all users");
    const users = await this.userService.getAllUsers();
    return successResponse(c, {
      users,
      total: users.length,
    });
  }

  @Get("/{id}")
  @OpenAPI({
    summary: "Get user by ID",
    description: "Retrieves a specific user by their ID",
    tags: ["Users"],
    requestSchema: {
      params: UserParamsSchema,
    },
    responseSchema: UserSchema,
    errorResponses: [
      {
        status: 404,
        description: "User not found",
      },
    ],
  })
  async getUser(
    c: InferApiContext<{
      requestSchema: { params: typeof UserParamsSchema };
      responseSchema: typeof UserSchema;
    }>,
  ) {
    const { id } = c.req.valid("param");
    this.logger.log(`Fetching user with id: ${id}`);

    const user = await this.userService.getUserById(id);
    if (!user) {
      return notFoundResponse(c, "User", id);
    }
    return successResponse(c, user);
  }

  @Post()
  @OpenAPI({
    summary: "Create a new user",
    description: "Creates a new user with the provided information",
    tags: ["Users"],
    requestSchema: {
      body: CreateUserSchema,
    },
    responseSchema: UserSchema,
  })
  async createUser(
    c: InferApiContext<{
      requestSchema: { body: typeof CreateUserSchema };
      responseSchema: typeof UserSchema;
    }>,
  ) {
    const { name, email } = c.req.valid("json");
    this.logger.log(`Creating user: ${name}`);

    const user = await this.userService.createUser(name, email);
    return successResponse(c, user, 201);
  }
}
