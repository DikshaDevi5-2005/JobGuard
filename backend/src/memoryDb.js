function newestFirst(a, b) {
  if (a.createdAt < b.createdAt) return 1;
  if (a.createdAt > b.createdAt) return -1;
  return 0;
}

function withoutUserId(item) {
  const copy = { ...item };
  delete copy.userId;
  return copy;
}

export function createMemoryDb() {
  const users = [];
  const analyses = [];

  return {
    close: async () => {},
    ping: async () => true,

    createUser: async (user) => {
      const exists = users.some((u) => u.email === user.email);
      if (exists) {
        const error = new Error("duplicate");
        error.code = 11000;
        throw error;
      }
      users.push({ ...user });
    },

    findUserByEmail: async (email) => users.find((u) => u.email === email) || null,

    findUserById: async (id) => users.find((u) => u.id === id) || null,

    saveAnalysis: async (userId, analysis) => {
      analyses.push({ ...analysis, userId });
    },

    listAnalyses: async (userId) => {
      return analyses
        .filter((a) => a.userId === userId)
        .sort(newestFirst)
        .slice(0, 200)
        .map(withoutUserId);
    },

    getAnalysis: async (id, userId) => {
      const found = analyses.find((a) => a.id === id && a.userId === userId);
      return found ? withoutUserId(found) : null;
    },
  };
}
