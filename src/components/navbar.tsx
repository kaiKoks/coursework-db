'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Users, ClipboardList, History, BookOpen, File  } from 'lucide-react';
import { cn } from '@/lib/utils';
import { OperatorUser } from '@/lib/dal';
import { OperatorSwitcher } from '@/components/operator-switcher';

interface NavbarProps {
  currentUserId: number;
  users: OperatorUser[];
}

export function Navbar({ currentUserId, users }: NavbarProps) {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Табели', icon: ClipboardList },
    { href: '/documents', label: 'Документы', icon: File },

    { href: '/employees', label: 'Сотрудники', icon: Users },
    { href: '/audit', label: 'Журнал изменений', icon: History },


  ];
  console.log(currentUserId, users)
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur supports-backdrop-filter:bg-white/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg text-slate-900 tracking-tight">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Calendar className="h-5 w-5" />
            </div>
            <span>Табель Т-13</span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {users.filter((usr) => usr.id == currentUserId)[0]?.role === 'Администратор' && (
              <Link
                href="/dictionaries"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
              >
                <BookOpen className="h-4 w-4" />
                <span>Справочники</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <OperatorSwitcher currentUserId={currentUserId} users={users} />
        </div>
      </div>
    </header>
  );
}
