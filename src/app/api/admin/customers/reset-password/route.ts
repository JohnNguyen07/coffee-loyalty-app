import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyPosStaff } from '@/lib/auth-utils';
import { canResetMemberPassword, canResetStaffPassword } from '@/lib/rbac/domain';
import { findStaffMemberAsync } from '@/lib/rbac/repository';
import {
  resetMemberAuthPassword,
  validateMemberPassword,
} from '@/lib/customers/auth-provision';

// POST /api/admin/customers/reset-password — Admin/Owner sets a new password for a customer member
export async function POST(request: NextRequest) {
  try {
    const staff = await verifyPosStaff();
    if (!staff || !canResetMemberPassword(staff.staffRole)) {
      return NextResponse.json(
        { error: 'Chỉ tài khoản Admin hoặc Owner mới có quyền đặt mật khẩu cho khách hàng.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const userId = String(body.userId || '').trim();
    if (!userId) {
      return NextResponse.json(
        { error: 'Thiếu ID khách hàng cần đặt mật khẩu.' },
        { status: 400 }
      );
    }

    let validPassword: string;
    try {
      validPassword = validateMemberPassword(body.newPassword);
    } catch (pwErr: unknown) {
      return NextResponse.json(
        { error: pwErr instanceof Error ? pwErr.message : 'Mật khẩu mới không hợp lệ.' },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    const { data: target, error: fetchErr } = await adminClient
      .from('users')
      .select('id, google_id, full_name, phone, email, role')
      .eq('id', userId)
      .maybeSingle();

    if (fetchErr || !target) {
      return NextResponse.json(
        { error: 'Không tìm thấy khách hàng cần đặt mật khẩu.' },
        { status: 404 }
      );
    }

    // Prevent ADMIN from bypassing staff hierarchy via the customers endpoint
    const linkedStaff = await findStaffMemberAsync({
      userId: target.id,
      email: target.email,
      phone: target.phone,
    });
    const isRootOwner = (target.email || '').toLowerCase() === 'admin@coffeehouse.vn';
    const targetStaffRole = isRootOwner
      ? 'OWNER'
      : linkedStaff && linkedStaff.isActive
        ? linkedStaff.role
        : target.role === 'ADMIN'
          ? 'ADMIN'
          : null;

    if (targetStaffRole && !canResetStaffPassword(staff.staffRole, targetStaffRole)) {
      return NextResponse.json(
        {
          error: `Vai trò của bạn (${staff.staffRole}) không được phép đặt mật khẩu cho tài khoản ${targetStaffRole}.`,
        },
        { status: 403 }
      );
    }

    const res = await resetMemberAuthPassword(adminClient, {
      publicUserId: target.id,
      googleId: target.google_id,
      email: target.email,
      fullName: target.full_name || target.phone || 'Khách hàng',
      phone: target.phone,
      newPassword: validPassword,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    // Best-effort audit log (never stores password text)
    try {
      await adminClient.from('rbac_audit_logs').insert({
        business_id: staff.businessId,
        actor_user_id: staff.dbUserId,
        actor_name: staff.fullName,
        actor_role: staff.staffRole,
        action: 'RESET_MEMBER_PASSWORD',
        target_type: 'CUSTOMER',
        target_id: target.id,
        target_name: target.full_name || target.phone || target.email || target.id,
        summary: `Đặt mật khẩu mới cho khách hàng ${target.full_name || target.phone || target.email}`,
        metadata: {
          provisioned: res.provisioned,
          targetPhone: target.phone || null,
        },
      });
    } catch {
      // Non-fatal
    }

    return NextResponse.json({
      success: true,
      provisioned: res.provisioned,
      message: `Đã đặt mật khẩu mới cho khách hàng ${target.full_name || target.phone}.`,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi máy chủ khi đặt mật khẩu khách hàng.' },
      { status: 500 }
    );
  }
}
