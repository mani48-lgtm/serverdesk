import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        ip_address,
        environment,
        description,
        created_at
      FROM servers
      ORDER BY id ASC
    `);

    return NextResponse.json({
      success: true,
      count: result.rowCount,
      servers: result.rows,
    });
  } catch (error) {
    console.error("Database query error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch servers",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { name, ip_address, environment, description } = body;

    //basic validation
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof ip_address !== "string" ||
      !ip_address.trim() ||
      typeof environment !== "string" ||
      !["development", "production", "database"].includes(environment)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid server data",
        },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `
        INSERT INTO servers (
          name,
          ip_address,
          environment,
          description
        )
        VALUES ($1, $2, $3, $4)
        RETURNING
          id,
          name,
          ip_address,
          environment,
          description,
          created_at
      `,
      [
        name.trim(),
        ip_address.trim(),
        environment,
        typeof description === "string" && description.trim()
          ? description.trim()
          : null,
      ],
    );

    return NextResponse.json(
      {
        success: true,
        message: "Server created successfully",
        server: result.rows[0],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create server error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create server",
      },
      { status: 500 },
    );
  }
}
