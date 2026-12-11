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
