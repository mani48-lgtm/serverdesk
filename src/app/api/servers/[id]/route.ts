import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    // 1. دریافت شناسه از URL
    const { id } = await context.params;

    // 2. اعتبارسنجی شناسه
    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid server ID",
        },
        { status: 400 },
      );
    }

    // 4. دریافت اطلاعات ارسالی
    const body = await request.json();

    const { name, ip_address, environment, description } = body;

    // 5. اعتبارسنجی اطلاعات
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100 ||
      typeof ip_address !== "string" ||
      !ip_address.trim() ||
      typeof environment !== "string" ||
      !["development", "production", "database"].includes(environment) ||
      (description !== undefined &&
        description !== null &&
        typeof description !== "string")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid server data",
        },
        { status: 400 },
      );
    }

    // 6. اجرای UPDATE در PostgreSQL
    const result = await pool.query(
      `
        UPDATE servers
        SET
          name = $1,
          ip_address = $2,
          environment = $3,
          description = $4,
          updated_at = NOW()
        WHERE id = $5
        RETURNING
          id,
          name,
          ip_address,
          environment,
          description,
          created_at,
          updated_at
      `,
      [
        name.trim(),
        ip_address.trim(),
        environment,
        typeof description === "string" && description.trim()
          ? description.trim()
          : null,
        id,
      ],
    );

    // 7. بررسی وجود سرور
    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Server not found",
        },
        { status: 404 },
      );
    }

    // 8. پاسخ موفقیت
    return NextResponse.json({
      success: true,
      message: "Server updated successfully",
      server: result.rows[0],
    });
  } catch (error) {
    console.error("Update server error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update server",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    //1. Get server ID
    const { id } = await context.params;

    //2. ID Validation
    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid server ID",
        },
        { status: 400 },
      );
    }

    //3. Delete from database
    const result = await pool.query(
      `
      DELETE FROM servers WHERE id=$1 RETURNING id, name
      `,
      [id],
    );

    //4. Test Servers
    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Server not found",
        },
        { status: 404 },
      );
    }

    //5. Successfully
    return NextResponse.json({
      success: true,
      message: "Server deleted successfully",
      server: result.rows[0],
    });
  } catch (error) {
    console.error("Delete server error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete server",
      },
      { status: 500 },
    );
  }
}
