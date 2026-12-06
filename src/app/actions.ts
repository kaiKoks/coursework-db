'use server';

import { client } from '@/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { verifyCredentials, createSession, verifySession } from '@/lib/auth';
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
  if (val && !Number.isNaN(Number(val))) {
    return Number(val);
  }

  const session = await verifySession();
  if (session?.userId) {
    return Number(session.userId);
  }

  throw new Error('Пользователь не авторизован. Войдите в систему заново.');
}

export async function switchOperatorAction(userId: number): Promise<ActionResult> {
  try {
    const cookieStore = await cookies();
    cookieStore.set('operator_id', String(userId), {
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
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
    const activeUserId = params.userId ?? (await getActiveUserId());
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
export async function submitTabelAction(tabelId: number, userId?: number): Promise<ActionResult> {
  try {
    const activeUserId = userId ?? (await getActiveUserId());
    const res = await client`SELECT submit_tabel(${tabelId}::int, ${activeUserId}::int) as status;`;
    revalidatePath('/');
    revalidatePath(`/tabel/${tabelId}`);
    return { success: true, message: `Табель отправлен на утверждение (статус: ${res[0]?.status})` };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка отправки табеля' };
  }
}

export async function approveTabelAction(tabelId: number, userId?: number): Promise<ActionResult> {
  try {
    const activeUserId = userId ?? (await getActiveUserId());
    const res = await client`SELECT approve_tabel(${tabelId}::int, ${activeUserId}::int) as status;`;
    revalidatePath('/');
    revalidatePath(`/tabel/${tabelId}`);
    return { success: true, message: `Табель утверждён (статус: ${res[0]?.status})` };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка утверждения табеля' };
  }
}

export async function rejectTabelAction(
  tabelId: number,
  userId?: number,
  reason: string = 'Требуется доработка'
): Promise<ActionResult> {
  try {
    const activeUserId = userId ?? (await getActiveUserId());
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
    const activeUserId = userId ?? (await getActiveUserId());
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
    const activeUserId = userId ?? (await getActiveUserId());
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
    const activeUserId = await getActiveUserId();
    const res = await client`
      SELECT create_tabel(${periodId}::int, ${podrazdelenieId}::int, ${activeUserId}::int) as id;
    `;
    const tabelId = res[0]?.id;

    if (tabelId) {
      await client`SELECT public.fill_tabel_from_documents(${tabelId}::int, true)`;
    }

    revalidatePath('/');
    return {
      success: true,
      message: `Табель №${tabelId} создан и заполнен (явки по умолчанию + документы-основания)`,
      data: tabelId,
    };
  } catch (err: any) {
    return { success: false, error: err.message || 'Не удалось создать табель' };
  }
}

export async function addSotrudnikAction(data: {
  fio: string;
  birthDate: string;
  hireDate: string;
  podrazdelenieId: number;
  dolznostId: number;
  grafikId: number;
  formaId: number;
  prikazId: number;
  tabelNomer?: number;
}) {
  try {
    const userId = await getActiveUserId();

    const [res] = await client<{ add_sotrudnik: number }[]>`
      SELECT public.add_sotrudnik(
        p_fio := ${data.fio},
        p_birth := ${data.birthDate}::date,
        p_hire := ${data.hireDate}::date,
        p_dolznost := ${data.dolznostId},
        p_podrazdelenie := ${data.podrazdelenieId},
        p_grafik := ${data.grafikId},
        p_forma := ${data.formaId},
        p_prikaz := ${data.prikazId},
        p_user := ${userId},
        p_tabel_nomer := ${data.tabelNomer ?? null}
      )
    `;

    revalidatePath('/employees');
    return {
      success: true,
      message: `Сотрудник зачислен (таб. № ${res.add_sotrudnik})`,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Ошибка при приёме сотрудника',
    };
  }
}

export async function fireSotrudnikAction(data: {
  tabelNomer: number;
  fireDate: string;
  prikazId: number;
}) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'Администратор') {
      return {
        success: false,
        error: 'Увольнять сотрудников может только администратор',
      };
    }

    const userId = await getActiveUserId();
    const [operator] = await client<{ name_role: string }[]>`
      SELECT r."name_role"
      FROM "user_system" u
      JOIN "user_role" r ON r."PK_user_role" = u."PK_user_role"
      WHERE u."PK_user_system" = ${userId}
    `;

    if (operator?.name_role !== 'Администратор') {
      return {
        success: false,
        error: 'Увольнять сотрудников может только администратор',
      };
    }

    const [res] = await client<{ fire_sotrudnik: string }[]>`
      SELECT public.fire_sotrudnik(
        p_tabel_nomer := ${data.tabelNomer},
        p_user := ${userId},
        p_prikaz := ${data.prikazId},
        p_date := ${data.fireDate}::date
      )
    `;

    revalidatePath('/employees');
    revalidatePath('/dictionaries');
    revalidatePath('/');
    return {
      success: true,
      message: res.fire_sotrudnik,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Ошибка при увольнении сотрудника',
    };
  }
}

export async function updatePrikazAction(formData: FormData) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'Администратор') {
      return {
        success: false,
        error: 'Изменять реквизиты приказов может только администратор',
      };
    }

    const pkPrikaz = Number(formData.get('pkPrikaz'));
    const nomerPrikaza = Number(formData.get('nomerPrikaza'));
    const datePrikaza = String(formData.get('datePrikaza') || '');

    await client`
      UPDATE "prikaz"
         SET "nomer_prikaza" = ${nomerPrikaza},
             "date_prikaza" = ${datePrikaza}::date
       WHERE "PK_prikaz" = ${pkPrikaz}
    `;

    revalidatePath('/dictionaries');
    revalidatePath('/employees');
    return { success: true, message: 'Реквизиты приказа обновлены' };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Ошибка обновления приказа',
    };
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

    const activeId = (user as any).userId ?? (user as any).id;
    const cookieStore = await cookies();
    cookieStore.set('operator_id', String(activeId), {
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
    });

    revalidatePath('/', 'layout');

    return {
      success: true,
      message: `Вход выполнен (${user.login})`,
      data: { id: activeId, login: user.login, role: user.role },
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

async function ensureAdmin() {
  const session = await verifySession();
  if (!session || session.role !== 'Администратор') {
    throw new Error('Доступ запрещён: изменять справочники может только администратор');
  }
}

function formatDbError(err: any, fallback: string): string {
  if (err?.code === '23503') {
    return 'Нельзя удалить запись: она используется в других таблицах системы';
  }
  return err?.message || fallback;
}

function revalidateDictPaths() {
  revalidatePath('/dictionaries');
  revalidatePath('/employees');
  revalidatePath('/tabel/[id]', 'page');
  revalidatePath('/');
}

// --- 1. Подразделения (podrazdelenie) ---
export async function savePodrazdelenieAction(data: {
  id?: number;
  kod: number;
  name: string;
  parentId: number | null;
}) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "podrazdelenie"
           SET "kod_podrazdelenia" = ${data.kod},
               "name_podrazdelenia" = ${data.name},
               "FK_PK_podrazdelenie" = ${data.parentId}
         WHERE "PK_podrazdelenie" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "podrazdelenie" ("kod_podrazdelenia", "name_podrazdelenia", "FK_PK_podrazdelenie")
        VALUES (${data.kod}, ${data.name}, ${data.parentId})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Подразделение обновлено' : 'Подразделение добавлено' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения подразделения') };
  }
}

export async function deletePodrazdelenieAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "podrazdelenie" WHERE "PK_podrazdelenie" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Подразделение удалено' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления подразделения') };
  }
}

// --- 2. Должности (dolznost) ---
export async function saveDolznostAction(data: {
  id?: number;
  fullName: string;
  shortName: string;
  kategoriaId: number | null;
}) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "dolznost"
           SET "full_name_dolznost" = ${data.fullName},
               "kratkoe_name_dolznost" = ${data.shortName},
               "PK_kategoria_personala" = ${data.kategoriaId}
         WHERE "PK_dolznost" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "dolznost" ("full_name_dolznost", "kratkoe_name_dolznost", "PK_kategoria_personala")
        VALUES (${data.fullName}, ${data.shortName}, ${data.kategoriaId})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Должность обновлена' : 'Должность добавлена' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения должности') };
  }
}

export async function deleteDolznostAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "dolznost" WHERE "PK_dolznost" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Должность удалена' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления должности') };
  }
}

// --- 3. Категории персонала (kategoria_personala) ---
export async function saveKategoriaAction(data: { id?: number; name: string }) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "kategoria_personala"
           SET "name_kategoria_personala" = ${data.name}
         WHERE "PK_kategoria_personala" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "kategoria_personala" ("name_kategoria_personala")
        VALUES (${data.name})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Категория обновлена' : 'Категория добавлена' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения категории') };
  }
}

export async function deleteKategoriaAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "kategoria_personala" WHERE "PK_kategoria_personala" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Категория удалена' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления категории') };
  }
}

// --- 4. Графики работы (grafik_raboti) ---
export async function saveGrafikAction(data: {
  id?: number;
  code: number;
  hours: number;
  tipNedeliId: number | null;
}) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "grafik_raboti"
           SET "code_grafik" = ${data.code},
               "hours_in_work_day" = ${data.hours},
               "PK_tip_rabochey_nedeli" = ${data.tipNedeliId}
         WHERE "PK_grafik_raboti" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "grafik_raboti" ("code_grafik", "hours_in_work_day", "PK_tip_rabochey_nedeli")
        VALUES (${data.code}, ${data.hours}, ${data.tipNedeliId})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'График работы обновлён' : 'График работы добавлен' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения графика') };
  }
}

export async function deleteGrafikAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "grafik_raboti" WHERE "PK_grafik_raboti" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'График работы удалён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления графика') };
  }
}

// --- 5. Типы рабочей недели (tip_rabochey_nedeli) ---
export async function saveTipNedeliAction(data: { id?: number; name: string }) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "tip_rabochey_nedeli"
           SET "name_rabochey_nedeli" = ${data.name}
         WHERE "PK_tip_rabochey_nedeli" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "tip_rabochey_nedeli" ("name_rabochey_nedeli")
        VALUES (${data.name})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Тип недели обновлён' : 'Тип недели добавлен' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения типа рабочей недели') };
  }
}

export async function deleteTipNedeliAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "tip_rabochey_nedeli" WHERE "PK_tip_rabochey_nedeli" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Тип недели удалён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления типа рабочей недели') };
  }
}

// --- 6. Формы оплаты труда (forma_oplati_truda) ---
export async function addFormaOplatiAction() {
  try {
    await ensureAdmin();
    await client`INSERT INTO "forma_oplati_truda" DEFAULT VALUES`;
    revalidateDictPaths();
    return { success: true, message: 'Новая форма оплаты труда добавлена' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка добавления формы оплаты') };
  }
}

export async function deleteFormaOplatiAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "forma_oplati_truda" WHERE "PK_forma_oplati_truda" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Форма оплаты удалена' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления формы оплаты') };
  }
}

// --- 7. Коды явок и неявок (kod_y_n) ---
export async function saveKodYNAction(data: {
  id?: number;
  code: string;
  fullName: string;
  primechanie: string;
  priznakId: number | null;
}) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "kod_y_n"
           SET "code" = ${data.code},
               "full_name_code_y_n" = ${data.fullName},
               "primechanie" = ${data.primechanie},
               "PK_priznak_oplachivaemosti" = ${data.priznakId}
         WHERE "PK_kod_y_n" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "kod_y_n" ("code", "full_name_code_y_n", "primechanie", "PK_priznak_oplachivaemosti")
        VALUES (${data.code}, ${data.fullName}, ${data.primechanie}, ${data.priznakId})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Код табеля обновлён' : 'Код табеля добавлен' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения кода табеля') };
  }
}

export async function deleteKodYNAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "kod_y_n" WHERE "PK_kod_y_n" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Код табеля удалён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления кода табеля') };
  }
}

// --- 8. Признаки оплачиваемости (priznak_oplachivaemosti) ---
export async function savePriznakOplatiAction(data: { id?: number; name: string }) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "priznak_oplachivaemosti"
           SET "name_priznak_oplachivaemosti" = ${data.name}
         WHERE "PK_priznak_oplachivaemosti" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "priznak_oplachivaemosti" ("name_priznak_oplachivaemosti")
        VALUES (${data.name})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Признак оплачиваемости обновлён' : 'Признак добавлен' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения признака') };
  }
}

export async function deletePriznakOplatiAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "priznak_oplachivaemosti" WHERE "PK_priznak_oplachivaemosti" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Признак удалён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления признака') };
  }
}

// --- 9. Типы документов (document_tip) ---
export async function saveDocumentTipAction(data: {
  id?: number;
  name: string;
  kodYNId?: number | null;
}) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "document_tip"
           SET "name_tip_document" = ${data.name},
               "PK_kod_y_n" = ${data.kodYNId ?? null}
         WHERE "PK_document_tip" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "document_tip" ("name_tip_document", "PK_kod_y_n")
        VALUES (${data.name}, ${data.kodYNId ?? null})
      `;
    }
    revalidateDictPaths();
    revalidatePath('/documents');
    return { success: true, message: data.id ? 'Тип документа обновлён' : 'Тип документа добавлен' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения типа документа') };
  }
}

export async function deleteDocumentTipAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "document_tip" WHERE "PK_document_tip" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Тип документа удалён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления типа документа') };
  }
}

// --- 10. Статусы табеля (status_tabel) ---
export async function saveStatusTabelAction(data: { id?: number; name: string }) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "status_tabel"
           SET "name_status_period" = ${data.name}
         WHERE "PK_status_tabel" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "status_tabel" ("name_status_period")
        VALUES (${data.name})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Статус табеля обновлён' : 'Статус табеля добавлен' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения статуса табеля') };
  }
}

export async function deleteStatusTabelAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "status_tabel" WHERE "PK_status_tabel" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Статус табеля удалён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления статуса табеля') };
  }
}

// --- 11. Статусы периодов (status_period) ---
export async function saveStatusPeriodAction(data: { id?: number; name: string }) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "status_period"
           SET "name_status_period" = ${data.name}
         WHERE "PK_status_period" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "status_period" ("name_status_period")
        VALUES (${data.name})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Статус периода обновлён' : 'Статус периода добавлен' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения статуса периода') };
  }
}

export async function deleteStatusPeriodAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "status_period" WHERE "PK_status_period" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Статус периода удалён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления статуса периода') };
  }
}

// --- 12. Роли пользователей (user_role) ---
export async function saveUserRoleAction(data: { id?: number; name: string; description: string }) {
  try {
    await ensureAdmin();
    if (data.id) {
      await client`
        UPDATE "user_role"
           SET "name_role" = ${data.name},
               "opisanie_polnomochiy" = ${data.description}
         WHERE "PK_user_role" = ${data.id}
      `;
    } else {
      await client`
        INSERT INTO "user_role" ("name_role", "opisanie_polnomochiy")
        VALUES (${data.name}, ${data.description})
      `;
    }
    revalidateDictPaths();
    return { success: true, message: data.id ? 'Роль обновлена' : 'Роль добавлена' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения роли') };
  }
}

export async function deleteUserRoleAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "user_role" WHERE "PK_user_role" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Роль удалена' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления роли') };
  }
}

// --- Приказы (create / delete) ---
export async function createPrikazAction(data: {
  namePrikaz: string;
  nomerPrikaza: number;
  datePrikaza: string;
}) {
  try {
    await ensureAdmin();
    await client`
      INSERT INTO "prikaz" ("name_prikaz", "nomer_prikaza", "date_prikaza")
      VALUES (${data.namePrikaz}, ${data.nomerPrikaza}, ${data.datePrikaza}::date)
    `;
    revalidateDictPaths();
    return { success: true, message: 'Приказ добавлен' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка при добавлении приказа') };
  }
}

export async function deletePrikazAction(id: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "prikaz" WHERE "PK_prikaz" = ${id}`;
    revalidateDictPaths();
    return { success: true, message: 'Приказ удалён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка при удалении приказа') };
  }
}

// --- Периоды учёта (period_ucheta) ---
const MONTHS_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

function formatMonthAndYear(dateStr: string): string {
  const [yearStr, monthStr] = dateStr.split('-');
  const monthName = MONTHS_RU[Number(monthStr) - 1] || monthStr;
  return `${monthName} ${yearStr}`;
}

export async function createPeriodUchetaAction(data: {
  monthAndYear?: string;
  dateStartPeriod: string;
  dateEndPeriod: string;
  statusId?: number;
}) {
  try {
    const session = await verifySession();
    if (!session) {
      return { success: false, error: 'Необходима авторизация' };
    }

    if (data.dateStartPeriod > data.dateEndPeriod) {
      return { success: false, error: 'Дата начала периода не может быть позже даты окончания' };
    }

    const existing = await client`
      SELECT "PK_period_tabel_uchet"
      FROM "period_tabel_uchet"
      WHERE "date_start_period" = ${data.dateStartPeriod}::date
        AND "date_end_period" = ${data.dateEndPeriod}::date
      LIMIT 1
    `;
    if (existing.length > 0) {
      return { success: false, error: 'Такой период учёта уже существует' };
    }

    let targetStatusId = data.statusId;
    if (!targetStatusId) {
      const [openStatus] = await client<{ PK_status_period: number }[]>`
        SELECT "PK_status_period"
        FROM "status_period"
        WHERE "name_status_period" = 'Открыт'
        LIMIT 1
      `;
      targetStatusId = openStatus?.PK_status_period ?? 1;
    }

    const monthAndYear =
      data.monthAndYear?.trim() || formatMonthAndYear(data.dateStartPeriod);

    await client`
      INSERT INTO "period_tabel_uchet" (
        "month_and_year",
        "date_start_period",
        "date_end_period",
        "PK_status_period"
      )
      VALUES (
        ${monthAndYear},
        ${data.dateStartPeriod}::date,
        ${data.dateEndPeriod}::date,
        ${targetStatusId}
      )
    `;

    revalidatePath('/');
    revalidatePath('/dictionaries');
    return { success: true, message: `Период учёта «${monthAndYear}» добавлен` };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка при создании периода учёта') };
  }
}

export async function updatePeriodStatusAction(periodId: number, statusId: number) {
  try {
    await ensureAdmin();
    await client`
      UPDATE "period_tabel_uchet"
         SET "PK_status_period" = ${statusId}
       WHERE "PK_period_tabel_uchet" = ${periodId}
    `;
    revalidatePath('/');
    revalidatePath('/dictionaries');
    return { success: true, message: 'Статус периода учёта обновлён' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка при изменении статуса периода') };
  }
}

// Автоматический пересчёт открытых табелей ("Формируется") при изменении документов сотрудника
async function syncOpenTabelsForEmployee(
  sotrudnikId: number,
  dateStart: string,
  dateEnd: string
) {
  const openTabels = await client<{ PK_tabel: number }[]>`
    SELECT t."PK_tabel"
    FROM "tabel" t
    JOIN "Sotrudnik" s ON s."PK_podrazdelenie" = t."PK_podrazdelenie"
    JOIN "status_tabel" st ON st."PK_status_tabel" = t."PK_status_tabel"
    JOIN "period_tabel_uchet" pu ON pu."PK_period_tabel_uchet" = t."PK_period_tabel_uchet"
    WHERE s."PK_sotrudnik" = ${sotrudnikId}
      AND st."name_status_period" = 'Формируется'
      AND pu."date_start_period" <= ${dateEnd}::date
      AND pu."date_end_period" >= ${dateStart}::date
  `;

  for (const row of openTabels) {
    await client`SELECT public.fill_tabel_from_documents(${row.PK_tabel}, true)`;
  }
}

export async function saveDocumentOsnovanieAction(data: {
  id?: number;
  nomerDocument: number;
  dateDocument: string;
  dateStartAction: string;
  dateEndAction: string;
  documentTipId: number;
  sotrudnikId: number;
}) {
  try {
    const session = await verifySession();
    if (!session) {
      return { success: false, error: 'Необходима авторизация' };
    }

    if (data.dateStartAction > data.dateEndAction) {
      return {
        success: false,
        error: 'Дата начала действия документа не может быть позже даты окончания',
      };
    }

    if (data.id) {
      const [prev] = await client<any[]>`
        SELECT "PK_sotrudnik",
               to_char("date_start_action", 'YYYY-MM-DD') AS "start",
               to_char("date_end_action", 'YYYY-MM-DD') AS "end"
        FROM "document_osnovanie"
        WHERE "PK_document_osnovanie" = ${data.id}
      `;

      await client`
        UPDATE "document_osnovanie"
           SET "nomer_document" = ${data.nomerDocument},
               "date_document" = ${data.dateDocument}::date,
               "date_start_action" = ${data.dateStartAction}::date,
               "date_end_action" = ${data.dateEndAction}::date,
               "PK_document_tip" = ${data.documentTipId},
               "PK_sotrudnik" = ${data.sotrudnikId}
         WHERE "PK_document_osnovanie" = ${data.id}
      `;

      if (prev) {
        await syncOpenTabelsForEmployee(prev.PK_sotrudnik, prev.start, prev.end);
      }
    } else {
      await client`
        INSERT INTO "document_osnovanie" (
          "nomer_document",
          "date_document",
          "date_start_action",
          "date_end_action",
          "PK_document_tip",
          "PK_sotrudnik"
        )
        VALUES (
          ${data.nomerDocument},
          ${data.dateDocument}::date,
          ${data.dateStartAction}::date,
          ${data.dateEndAction}::date,
          ${data.documentTipId},
          ${data.sotrudnikId}
        )
      `;
    }

    await syncOpenTabelsForEmployee(
      data.sotrudnikId,
      data.dateStartAction,
      data.dateEndAction
    );

    revalidatePath('/documents');
    revalidatePath('/');
    return {
      success: true,
      message: data.id
        ? 'Документ обновлён, открытые табели пересчитаны'
        : 'Документ добавлен и учтён в открытых табелях',
    };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка сохранения документа') };
  }
}

export async function deleteDocumentOsnovanieAction(id: number) {
  try {
    const session = await verifySession();
    if (!session) {
      return { success: false, error: 'Необходима авторизация' };
    }

    const [doc] = await client<any[]>`
      SELECT "PK_sotrudnik",
             to_char("date_start_action", 'YYYY-MM-DD') AS "start",
             to_char("date_end_action", 'YYYY-MM-DD') AS "end"
      FROM "document_osnovanie"
      WHERE "PK_document_osnovanie" = ${id}
    `;

    await client`DELETE FROM "document_osnovanie" WHERE "PK_document_osnovanie" = ${id}`;

    if (doc) {
      await syncOpenTabelsForEmployee(doc.PK_sotrudnik, doc.start, doc.end);
    }

    revalidatePath('/documents');
    revalidatePath('/');
    return { success: true, message: 'Документ удалён, открытые табели обновлены' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка удаления документа') };
  }
}

export async function refillTabelFromDocsAction(tabelId: number) {
  try {
    const session = await verifySession();
    if (!session) {
      return { success: false, error: 'Необходима авторизация' };
    }

    const [tabelInfo] = await client<any[]>`
      SELECT st."name_status_period" AS "tabel_status",
             sp."name_status_period" AS "period_status"
      FROM "tabel" t
      JOIN "status_tabel" st ON st."PK_status_tabel" = t."PK_status_tabel"
      JOIN "period_tabel_uchet" pu ON pu."PK_period_tabel_uchet" = t."PK_period_tabel_uchet"
      JOIN "status_period" sp ON sp."PK_status_period" = pu."PK_status_period"
      WHERE t."PK_tabel" = ${tabelId}
    `;

    if (!tabelInfo) {
      return { success: false, error: 'Табель не найден' };
    }
    if (tabelInfo.period_status === 'Закрыт') {
      return { success: false, error: 'Период учёта закрыт для изменений' };
    }
    if (tabelInfo.tabel_status !== 'Формируется') {
      return {
        success: false,
        error: `Перезаполнение доступно только для табеля в статусе «Формируется»`,
      };
    }

    await client`SELECT public.fill_tabel_from_documents(${tabelId}::int, true)`;

    revalidatePath(`/tabel/${tabelId}`);
    revalidatePath('/');
    return { success: true, message: 'Табель перезаполнен по документам-основаниям' };
  } catch (err: any) {
    return { success: false, error: formatDbError(err, 'Ошибка перезаполнения табеля') };
  }
}

// --- Назначение руководителя подразделения + аккаунт в системе ---
export async function assignDepartmentHeadAction(data: {
  podrazdelenieId: number;
  sotrudnikId: number | null;
  moveToDepartment?: boolean;
  createOrUpdateAccount?: boolean;
  login?: string;
  password?: string;
}) {
  try {
    await ensureAdmin();

    await client`
      SELECT public.assign_department_head(
        p_podrazdelenie_id := ${data.podrazdelenieId}::int,
        p_sotrudnik_id := ${data.sotrudnikId}::int,
        p_move_to_department := ${data.moveToDepartment ?? true}::boolean,
        p_create_or_update_account := ${data.createOrUpdateAccount ?? false}::boolean,
        p_login := ${data.login?.trim() || null}::text,
        p_password := ${data.password?.trim() || null}::text
      )
    `;

    revalidateDictPaths();
    return {
      success: true,
      message: data.sotrudnikId
        ? 'Руководитель подразделения назначен'
        : 'Руководитель снят с подразделения',
    };
  } catch (err: any) {
    return {
      success: false,
      error: formatDbError(err, 'Ошибка назначения руководителя подразделения'),
    };
  }
}

// --- Управление аккаунтами пользователей (user_system) ---
export async function saveSystemUserAction(data: {
  userId?: number | null;
  login: string;
  password?: string;
  roleId: number;
  sotrudnikId: number | null;
}) {
  try {
    await ensureAdmin();

    await client`
      SELECT public.save_system_user(
        p_user_id := ${data.userId ?? null}::int,
        p_login := ${data.login.trim()}::text,
        p_password := ${data.password?.trim() || null}::text,
        p_role_id := ${data.roleId}::int,
        p_sotrudnik_id := ${data.sotrudnikId}::int
      )
    `;

    revalidateDictPaths();
    return {
      success: true,
      message: data.userId ? 'Учётная запись обновлена' : 'Учётная запись создана',
    };
  } catch (err: any) {
    return {
      success: false,
      error: formatDbError(err, 'Ошибка сохранения учётной записи'),
    };
  }
}

export async function deleteSystemUserAction(userId: number) {
  try {
    await ensureAdmin();
    await client`DELETE FROM "user_system" WHERE "PK_user_system" = ${userId}`;
    revalidateDictPaths();
    return { success: true, message: 'Учётная запись удалена' };
  } catch (err: any) {
    return {
      success: false,
      error: formatDbError(err, 'Ошибка удаления учётной записи'),
    };
  }
}