import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseJsClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveSupabaseUrl, resolveSupabaseAnonKey } from '@/lib/supabase/client';
import { validatePasswordChangeInput } from '@/lib/rbac/domain';
import { resolveUserRbac } from '@/lib/rbac/server-guard';
import { recordRbacAuditLog } from '@/lib/rbac/repository';

// POST /api/auth/change-password — Authenticated user changes their own password
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user || !user.email) {
      return NextResponse.json(
        { error: 'Bạn cần đăng nhập để đổi mật khẩu.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    let valid: { currentPassword: string; newPassword: string };
    try {
      valid = validatePasswordChangeInput({
        currentPassword: body.currentPassword,
        newPassword: body.newPassword,
        confirmPassword: body.confirmPassword,
      });
    } catch (valErr: unknown) {
      return NextResponse.json(
        { error: valErr instanceof Error ? valErr.message : 'Dữ liệu mật khẩu không hợp lệ.' },
        { status: 400 }
      );
    }

    // Verify current password using an isolated non-persisted client
    const verifier = createSupabaseJsClient(
      resolveSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL),
      resolveSupabaseAnonKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { error: verifyErr } = await verifier.auth.signInWithPassword({
      email: user.email,
      password: valid.currentPassword,
    });

    if (verifyErr) {
      return NextResponse.json(
        { error: 'Mật khẩu hiện tại không chính xác.' },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    const { error: updateErr } = await adminClient.auth.admin.updateUserById(user.id, {
      password: valid.newPassword,
    });

    if (updateErr) {
      return NextResponse.json(
        { error: updateErr.message || 'Không thể cập nhật mật khẩu mới.' },
        { status: 500 }
      );
    }

    // Refresh session cookie with new password (best-effort)
    await supabase.auth.signInWithPassword({
      email: user.email,
      password: valid.newPassword,
    });

    // Record audit log for staff accounts (never stores passwords)
    try {
      const rbac = await resolveUserRbac();
      if (rbac) {
        await recordRbacAuditLog({
          actor: rbac,
          action: 'CHANGE_OWN_PASSWORD',
          targetType: 'STAFF',
          targetId: rbac.userId,
          targetName: rbac.fullName,
          summary: `${rbac.fullName} (${rbac.role}) tự đổi mật khẩu tài khoản.`,
          metadata: { role: rbac.role },
        });
      }
    } catch {
      // Non-fatal audit logging failure
    }

    return NextResponse.json({
      success: true,
      message: 'Đổi mật khẩu thành công!',
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi máy chủ khi đổi mật khẩu.' },
      { status: 500 }
    );
  }
}
