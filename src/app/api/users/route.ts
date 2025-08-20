import { NextResponse } from "next/server";
import { PrismaUserRepository } from "@/modules/users/infrastructure/repositories/PrismaUserRepository";
import { ListUsers } from "@/modules/users/application/queries/ListUsers";
import { CreateUserUseCase } from "@/modules/users/application/use-cases/CreateUserUseCase";
import { handleApiError } from "@/shared/utils/api";
import { getAuthContext } from "@/shared/utils/auth";

export async function GET(req: Request) {
  try {
    const { orgId } = await getAuthContext();
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const limit = Number(url.searchParams.get("limit") ?? 50);
    const offset = Number(url.searchParams.get("offset") ?? 0);

    const listQuery = new ListUsers(new PrismaUserRepository());
    const users = await listQuery.exec({ orgId }, { q, limit, offset });
    
    return NextResponse.json(users);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { orgId } = await getAuthContext();
    const body = await req.json();

    const createUseCase = new CreateUserUseCase(new PrismaUserRepository());
    const user = await createUseCase.execute({ orgId }, body);
    
    return NextResponse.json(user);
  } catch (error) {
    return handleApiError(error);
  }
}