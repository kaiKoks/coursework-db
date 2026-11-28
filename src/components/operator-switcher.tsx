'use client';

import { useState } from 'react';
import { OperatorUser } from '@/lib/dal';
import { logoutAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut } from 'lucide-react';

interface OperatorSwitcherProps {
  currentUserId: number;
  users: OperatorUser[];
}

export function OperatorSwitcher({ currentUserId, users }: OperatorSwitcherProps) {
  const [loading, setLoading] = useState(false);

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logoutAction();
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'Администратор':
        return 'destructive';
      case 'Табельщик':
        return 'default';
      case 'Руководитель подразделения':
        return 'warning';
      case 'Бухгалтер':
        return 'success';
      default:
        return 'secondary';
    }
  };

  const getInitials = (user?: OperatorUser) => {
    if (!user) return 'ОП';
    if (user.login === 'admin') return 'АД';
    if (user.login === 'tabel') return 'ТБ';
    if (user.login === 'boss1') return 'Р1';
    if (user.login === 'boss2') return 'Р2';
    if (user.login === 'buh') return 'БХ';
    return user.login.substring(0, 2).toUpperCase();
  };

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/80">
        <div className="h-8 w-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
          {getInitials(currentUser)}
        </div>
        <div className="hidden sm:block">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-800">{currentUser?.login}</span>
            <Badge variant={getRoleBadgeVariant(currentUser?.role || '') as any} className="text-[10px] px-1.5 py-0">
              {currentUser?.role}
            </Badge>
          </div>
          <p className="text-[10px] text-slate-500 truncate max-w-[160px]">
            {currentUser?.fio || currentUser?.department || 'Системный оператор'}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleLogout}
        disabled={loading}
        className="h-9 px-3 text-xs text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50/60"
        title="Выйти из учётной записи"
      >
        <LogOut className="h-3.5 w-3.5 sm:mr-1.5" />
        <span className="hidden sm:inline">{loading ? 'Выход...' : 'Выйти'}</span>
      </Button>
    </div>
  );
}