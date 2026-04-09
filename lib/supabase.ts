// TODO: 실제 Supabase 서비스 연동 시 @supabase/supabase-js로 교체
// import { createClient } from "@supabase/supabase-js";
// export const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// );

/** stub 데이터 행 — 도메인 객체를 그대로 넣을 수 있도록 유연한 타입 */
type StubValue =
  | string
  | number
  | boolean
  | null
  | StubValue[]
  | { [key: string]: StubValue };
type StubRow = { [key: string]: StubValue };

interface StubQueryResult<T = StubRow> {
  data: T[] | T | null;
  error: null;
}

interface StubStorageResult {
  path: string;
  error: null;
}

/**
 * Supabase의 쿼리 빌더를 흉내내는 thenable 체인 빌더.
 * `.select().eq().single()` 또는 `.select()` 단독 await 모두 지원한다.
 */
interface StubChainBuilder extends PromiseLike<StubQueryResult> {
  eq: (column: string, value: string) => StubChainBuilder;
  single: () => Promise<StubQueryResult>;
  select: (columns?: string) => StubChainBuilder;
}

interface StubQueryBuilder {
  select: (columns?: string) => StubChainBuilder;
  insert: (data: StubRow) => Promise<StubQueryResult>;
  update: (data: StubRow) => StubChainBuilder;
  eq: (column: string, value: string) => StubChainBuilder;
  single: () => Promise<StubQueryResult>;
}

function createStubChainBuilder(
  resolvedData: StubQueryResult = { data: [], error: null }
): StubChainBuilder {
  const builder: StubChainBuilder = {
    eq: () => builder,
    single: async () => ({ data: null, error: null }),
    select: () => builder,
    then<TResult1 = StubQueryResult, TResult2 = never>(
      onfulfilled?:
        | ((value: StubQueryResult) => TResult1 | PromiseLike<TResult1>)
        | null
        | undefined,
      onrejected?:
        | ((reason: Error) => TResult2 | PromiseLike<TResult2>)
        | null
        | undefined
    ): PromiseLike<TResult1 | TResult2> {
      return Promise.resolve(resolvedData).then(onfulfilled, onrejected);
    },
  };
  return builder;
}

function createStubQueryBuilder(): StubQueryBuilder {
  return {
    select: () => createStubChainBuilder({ data: [], error: null }),
    insert: async (data) => ({
      data: { id: `stub-${Date.now()}`, ...data },
      error: null,
    }),
    update: () => createStubChainBuilder(),
    eq: () => createStubChainBuilder(),
    single: async () => ({ data: null, error: null }),
  };
}

export const supabaseClient = {
  storage: {
    upload: async (
      path: string,
      _file: Blob
    ): Promise<StubStorageResult> => {
      // TODO: 실제 Supabase Storage 연동 시 교체
      return { path: `stub-storage/${path}`, error: null };
    },
    getPublicUrl: (path: string) => ({
      data: { publicUrl: `https://stub.supabase.co/storage/${path}` },
    }),
  },
  from: (_table: string): StubQueryBuilder => {
    // TODO: 실제 Supabase DB 연동 시 교체
    return createStubQueryBuilder();
  },
};

