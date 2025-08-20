import { NextResponse } from "next/server";
import { PrismaUserRepository } from "@/modules/users/infrastructure/repositories/PrismaUserRepository";
import { UpdateUserUseCase } from "@/modules/users/application/use-cases/UpdateUserUseCase";
import { DeleteUserUseCase } from "@/modules/users/application/use-cases/DeleteUserUseCase";
import { handleApiError } from "@/shared/utils/api";
import { getAuthContext } from "@/shared/utils/auth";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const { orgId } = await getAuthContext();
    const body = await req.json();

    const updateUseCase = new UpdateUserUseCase(new PrismaUserRepository());
    const user = await updateUseCase.execute({ orgId }, { ...body, id: params.id });
    
    return NextResponse.json(user);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { orgId } = await getAuthContext();

    const deleteUseCase = new DeleteUserUseCase(new PrismaUserRepository());
    await deleteUseCase.execute({ orgId }, params.id);
    
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}