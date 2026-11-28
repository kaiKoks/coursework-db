'use server';

import { client } from '@/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { verifyCredentials, createSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
 interface ActionResult<T = any> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

export async function getActiveUserId(): Promise<number> {
  const cookieStore = await cookies();
  const val = cookieStore.get('operator_id')?.value;
  return val ? Number(val) : 2; // По умолчанию: Табельщик (ID 2)
}

export async function switchOperatorAction(userId: number): Promise<ActionResult> {
  try {
    const cookieStore = await cookies();
    cookieStore.set('operator_id', String(userId), {
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
    });
    revalidatePath('/', 'layout');
    return { success: true, message: `Переключено на оператора с ID ${userId}` };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка переключения оператора' };
  }
}

export async function setOtmetkaAction(params: {
  tabelId: number;
  tabelNomer: number;
  date: string;
  code: string;
  hours?: number | null;
  userId?: number;
  prichina?: string;
}): Promise<ActionResult> {
  try {
    const activeUserId = params.userId || await getActiveUserId();
    const { tabelId, tabelNomer, date, code, hours = null, prichina = 'Правка оператора' } = params;
    const res = await client`
      SELECT set_otmetka(
        ${tabelId}::int,
        ${tabelNomer}::int,
        ${date}::date,
        ${code}::varchar,
        ${hours}::int,
        ${activeUserId}::int,
        ${prichina}::text
      ) as msg;
    `;
    revalidatePath('/tabel/[id]', 'page');
    revalidatePath('/');
    return { success: true, message: res[0]?.msg || 'Отметка успешно сохранена' };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка при сохранении отметки' };
  }
}

export async function submitTabelAction(tabelId: number): Promise<ActionResult> {
  try {
    const res = await client`SELECT submit_tabel(${tabelId}::int) as status;`;
    revalidatePath('/');
    revalidatePath(`/tabel/${tabelId}`);
    return { success: true, message: `Табель отправлен на утверждение (статус: ${res[0]?.status})` };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка отправки табеля' };
  }
}

export async function approveTabelAction(tabelId: number, userId?: number): Promise<ActionResult> {
  try {
    const activeUserId = userId || await getActiveUserId();
    const res = await client`SELECT approve_tabel(${tabelId}::int, ${activeUserId}::int) as status;`;
    revalidatePath('/');
    revalidatePath(`/tabel/${tabelId}`);
    return { success: true, message: `Табель утверждён (статус: ${res[0]?.status})` };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка утверждения табеля' };
  }
}

export async function rejectTabelAction(tabelId: number, userId?: number, reason: string = 'Требуется доработка'): Promise<ActionResult> {
  try {
    const activeUserId = userId || await getActiveUserId();
    const res = await client`SELECT reject_tabel(${tabelId}::int, ${activeUserId}::int, ${reason}::text) as status;`;
    revalidatePath('/');
    revalidatePath(`/tabel/${tabelId}`);
    return { success: true, message: `Табель возвращён на доработку (статус: ${res[0]?.status})` };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка отклонения табеля' };
  }
}

export async function sendToAccountingAction(tabelId: number, userId?: number): Promise<ActionResult> {
  try {
    const activeUserId = userId || await getActiveUserId();
    const res = await client`SELECT send_tabel_to_accounting(${tabelId}::int, ${activeUserId}::int) as status;`;
    revalidatePath('/');
    revalidatePath(`/tabel/${tabelId}`);
    return { success: true, message: `Табель передан в бухгалтерию (статус: ${res[0]?.status})` };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка передачи табеля' };
  }
}

export async function closeTabelAction(tabelId: number, userId?: number): Promise<ActionResult> {
  try {
    const activeUserId = userId || await getActiveUserId();
    const res = await client`SELECT close_tabel(${tabelId}::int, ${activeUserId}::int) as status;`;
    revalidatePath('/');
    revalidatePath(`/tabel/${tabelId}`);
    return { success: true, message: `Табель закрыт (статус: ${res[0]?.status})` };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка закрытия табеля' };
  }
}

export async function createTabelAction(periodId: number, podrazdelenieId: number): Promise<ActionResult> {
  try {
    const res = await client`SELECT create_tabel(${periodId}::int, ${podrazdelenieId}::int) as id;`;
    revalidatePath('/');
    return { success: true, message: `Табель успешно создан (ID: ${res[0]?.id})`, data: res[0]?.id };
  } catch (err: any) {
    return { success: false, error: err.message || 'Не удалось создать табель' };
  }
}

export async function addSotrudnikAction(data: {
  fio: string;
  birthDate: string;
  hireDate: string;
  dolznostId: number;
  podrazdelenieId: number;
  grafikId: number;
  formaId: number;
  userId?: number;
  tabelNomer?: number;
}): Promise<ActionResult> {
  try {
    const activeUserId = data.userId || await getActiveUserId();
    const { fio, birthDate, hireDate, dolznostId, podrazdelenieId, grafikId, formaId, tabelNomer = null } = data;
    const res = await client`
      SELECT add_sotrudnik(
        ${fio}::varchar,
        ${birthDate}::date,
        ${hireDate}::date,
        ${dolznostId}::int,
        ${podrazdelenieId}::int,
        ${grafikId}::int,
        ${formaId}::int,
        ${activeUserId}::int,
        ${tabelNomer}::int
      ) as id;
    `;
    revalidatePath('/employees');
    return { success: true, message: `Сотрудник успешно добавлен (ID: ${res[0]?.id})`, data: res[0]?.id };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка добавления сотрудника' };
  }
}

export async function fireSotrudnikAction(data: {
  tabelNomer: number;
  fireDate: string;
  userId?: number;
}): Promise<ActionResult> {
  try {
    const activeUserId = data.userId || await getActiveUserId();
    const { tabelNomer, fireDate } = data;
    const res = await client`
      SELECT fire_sotrudnik(${tabelNomer}::int, ${activeUserId}::int, ${fireDate}::date) as msg;
    `;
    revalidatePath('/employees');
    return { success: true, message: res[0]?.msg || 'Сотрудник уволен' };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка увольнения сотрудника' };
  }
}
export async function loginAction(login: string, password: string): Promise<ActionResult> {
  try {
    const cleanLogin = login.trim();
    if (!cleanLogin || !password) {
      return { success: false, error: 'Введите логин и пароль' };
    }

    const user = await verifyCredentials(cleanLogin, password);
    if (!user) {
      return { success: false, error: 'Неверный логин или пароль' };
    }

    await createSession(user);
    revalidatePath('/', 'layout');

    return {
      success: true,
      message: `Вход выполнен (${user.login})`,
      data: { id: user.id, login: user.login, role: user.role },
    };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Ошибка при входе в систему' };
  }
}
export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('session');
  cookieStore.delete('operator_id');
  revalidatePath('/', 'layout');
  redirect('/login');
}