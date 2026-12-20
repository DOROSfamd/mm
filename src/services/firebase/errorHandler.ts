import { auth } from './config';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const user = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFriendlyFirebaseError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('insufficient permissions')) {
    return 'Недостаточно прав. Убедитесь, что вы вошли как подтверждённый владелец (admin@mm.tj).';
  }
  if (lower.includes('quota')) {
    return 'Достигнут дневной лимит Firestore. Квота обновится на следующий день.';
  }
  if (lower.includes('invalid-credential') || lower.includes('wrong-password') || lower.includes('user-not-found')) {
    return 'Неверный email или пароль администратора.';
  }
  if (lower.includes('too-many-requests')) {
    return 'Слишком много попыток входа. Попробуйте через несколько минут.';
  }
  if (lower.includes('popup-closed-by-user')) {
    return 'Окно авторизации закрыто до завершения входа.';
  }
  if (lower.includes('operation-not-allowed')) {
    return 'Этот способ входа пока не включён в Firebase Console.';
  }
  if (lower.includes('network-request-failed') || lower.includes('offline')) {
    return 'Нет соединения с Firebase. Проверьте интернет или конфигурацию.';
  }
  return 'Не удалось выполнить операцию. Проверьте данные и попробуйте снова.';
}
