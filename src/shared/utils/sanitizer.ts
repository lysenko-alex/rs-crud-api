export const DataSanitizer = {
  trimString(value: string): string {
    return value.trim();
  },

  sanitizeStringArray(arr: string[]): string[] {
    return arr.map((item) => DataSanitizer.trimString(item));
  },

  sanitizeUserData<T extends { username: string; hobbies: string[] }>(data: T): T {
    return {
      ...data,
      username: DataSanitizer.trimString(data.username),
      hobbies: DataSanitizer.sanitizeStringArray(data.hobbies),
    };
  },
};
