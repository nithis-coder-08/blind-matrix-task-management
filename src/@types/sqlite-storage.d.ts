declare module 'react-native-sqlite-storage' {
  interface SQLiteDatabase {
    executeSql(statement: string, params?: any[]): Promise<[ResultSet]>;
  }

  interface ResultSet {
    rows: {
      length: number;
      item(i: number): any;
    };
  }

  function enablePromise(enable: boolean): void;

  function openDatabase(params: {
    name: string;
    location?: string;
  }): Promise<SQLiteDatabase>;

  const SQLiteDatabase: unknown;
  const ResultSet: unknown;
}
